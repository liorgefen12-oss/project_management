import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiMutation } from "../../apiCalls";
import { queryKeys } from "../../queryKeys";
import type { ProjectCompletion } from "../../types";
import { errorMessage } from "../../ErrorClasses";
import { useBoardMessageStore } from "../../../stores/useBoardMessageStore";

export function useCompleteProject(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiMutation<ProjectCompletion>(
        projectId,
        `/projects/${projectId}/complete`,
        { method: "POST" },
      ),
    onError: (error) => {
      useBoardMessageStore
        .getState()
        .showMessage("Project cannot be completed", errorMessage(error));
    },
    onSuccess: (completion) => {
      client.invalidateQueries({
        queryKey: queryKeys.projects.detail(projectId),
        exact: true,
        //only the entry whose key is exactly ["projects", id]
        //dont invalidate+refetch completion (set below) or tasks (dont change)
      });
      client.setQueryData(queryKeys.projects.completion(projectId), completion);
      client.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(projectId),
        //update the audit logs panel so it'll show the last entry
      });
      useBoardMessageStore
        .getState()
        .showMessage("Task executed successfully", "");
    },
  });
}
