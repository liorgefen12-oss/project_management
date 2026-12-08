import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { CreateTaskInput, Task } from "../../types";
import { useState } from "react";
import { errorMessage } from "../../ErrorClasses";
import { useBoardMessageStore } from "../../../stores/useBoardMessageStore";
export function useCreateTask() {
  const client = useQueryClient();
  const [errorText, setErrorText] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (task: CreateTaskInput) =>
      apiMutation<Task>(task.project, "/tasks", {
        method: "POST",
        body: JSON.stringify(task),
      }),
    onMutate: () => setErrorText(null),
    onError: (error) => setErrorText(errorMessage(error)),
    onSuccess: (task) => {
      client.setQueryData(queryKeys.tasks.detail(task.task_id), task);
      //saved in cache as ["tasks", task.task_id]

      client.invalidateQueries({
        queryKey: queryKeys.projects.tasks(task.project),
      });
      client.invalidateQueries({
        queryKey: queryKeys.projects.properties(task.project),
      });
      client.invalidateQueries({
        queryKey: queryKeys.projects.completion(task.project),
      });
      client.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(task.project),
      });

      useBoardMessageStore
        .getState()
        .showMessage("Task created successfully", "");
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
