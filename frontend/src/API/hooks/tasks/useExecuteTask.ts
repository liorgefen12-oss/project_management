import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { ExecutedTaskProject } from "../../types";
import { errorMessage } from "../../ErrorClasses";
import { useBoardMessageStore } from "../../../store/useBoardMessageStore";

export function useExecuteTask(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) =>
      apiMutation<ExecutedTaskProject>(projectId, `/tasks/${taskId}/execute`, {
        method: "POST",
      }),
    onError: (error) => {
      useBoardMessageStore
        .getState()
        .showMessage(
          "Task unavailable, could not be executed",
          errorMessage(error),
        );
    },
    onSettled: (_data, _error, taskId) => {
      client.invalidateQueries({
        queryKey: queryKeys.projects.detail(projectId),
        exact: true,
      });
      client.invalidateQueries({
        queryKey: queryKeys.projects.tasks(projectId),
      });
      client.invalidateQueries({
        queryKey: queryKeys.projects.completion(projectId),
      });
      client.invalidateQueries({
        queryKey: queryKeys.projects.properties(projectId),
      });
      client.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
        exact: true,
      });
      client.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(projectId),
      });
    },
  });
}
