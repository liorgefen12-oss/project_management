import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { ExecutedTaskProject } from "../../types";
import { errorMessage } from "../../../ErrorClasses";
import { useBoardMessageStore } from "../../../store/useBoardMessageStore";

export function useExecuteTask(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) =>
      apiMutation<ExecutedTaskProject>(projectId, `/tasks/${taskId}/execute`, {
        method: "POST",
      }),
    onError: (error) => {
      useBoardMessageStore.getState().showMessage(
        "Task unavailable, could not be executed",
        errorMessage(error),
      );
    },
    onSettled: () => {
      // update all related cache
      client.invalidateQueries({
        queryKey: queryKeys.projects.detail(projectId),
      });
      client.invalidateQueries({ queryKey: queryKeys.projects.list() });
      client.invalidateQueries({ queryKey: queryKeys.tasks.all });
      client.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
    },
  });
}
