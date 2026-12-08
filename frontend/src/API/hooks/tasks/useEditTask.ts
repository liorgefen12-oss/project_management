import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { EditTaskInput, EditTaskResponse } from "../../types";
import { useState } from "react";
import { errorMessage } from "../../ErrorClasses";
import { useBoardMessageStore } from "../../../stores/useBoardMessageStore";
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
    onSuccess: ({ task }, { changes }) => {
      client.setQueryData(queryKeys.tasks.detail(task.task_id), task);
      if (changes.description !== undefined) {
        client.invalidateQueries({
          queryKey: queryKeys.tasks.description(task.task_id),
        });
      }
      // Predecessor changes can affect executability of other tasks too
      client.invalidateQueries({
        queryKey: queryKeys.projects.tasks(task.project), //update all tasks of project
      });
      client.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(task.project),
      });

      useBoardMessageStore
        .getState()
        .showMessage("Task updated successfully", "");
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
