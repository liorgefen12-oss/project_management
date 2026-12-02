import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../../apiFetch";
import { queryKeys } from "../../queryKeys";
import type { ProjectCompletion } from "../../types";

export function useCompleteProject(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<ProjectCompletion>(`/projects/${projectId}/complete`, {
        method: "POST",
      }),
    onSuccess: () => {
      client.invalidateQueries({
        queryKey: queryKeys.projects.detail(projectId),
      });
      client.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(projectId),
      });
    },
  });
}
