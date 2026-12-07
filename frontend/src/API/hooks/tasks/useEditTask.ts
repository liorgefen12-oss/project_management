import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { EditTaskInput, EditTaskResponse } from "../../types";
import { useState } from "react";
import { errorMessage } from "../../../ErrorClasses";

export function useEditTask(projectId: string) {
  const client = useQueryClient();
  const [errorText, setErrorText] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: ({
      taskId,
      changes,
    }: {
      taskId: string;
      changes: EditTaskInput;
    }) =>
      apiMutation<EditTaskResponse>(projectId, `/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onMutate: () => setErrorText(null),
    onError: (error) => setErrorText(errorMessage(error)),
    onSuccess: ({ task }) => {
      client.setQueryData(queryKeys.tasks.detail(task.task_id), task);
      // Predecessor changes can affect executability of other tasks too
      client.invalidateQueries({ queryKey: queryKeys.tasks.all }); //update all tasks
      client.invalidateQueries({
        queryKey: queryKeys.projects.tasks(task.project), //update all tasks of project
      });
      client.invalidateQueries({
        queryKey: queryKeys.projects.properties(task.project),
      });
    },
  });
  return {
    ...mutation,
    errorText,
    reset: () => {
      mutation.reset();
      setErrorText(null);
    },
  };
}
