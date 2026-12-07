import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { CreateTaskInput, Task } from "../../types";

export function useCreateTask() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (task: CreateTaskInput) =>
      apiMutation<Task>(task.project, "/tasks", {
        method: "POST",
        body: JSON.stringify(task),
      }),
    onSuccess: (task) => {
      client.setQueryData(queryKeys.tasks.detail(task.task_id), task);
      //saved in cache as ["tasks", task.task_id]

      client.invalidateQueries({
        queryKey: queryKeys.projects.detail(task.project),
      });
      client.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
    },
  });
}
