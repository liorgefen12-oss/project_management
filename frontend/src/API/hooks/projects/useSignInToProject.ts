import { apiFetch } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import { errorMessage } from "../../ErrorClasses";
import { useGlobalStore } from "../../../stores/useGlobalStore";

export function useSignInToProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) =>
      apiFetch<void>(`/projects/${projectId}/sign-in`, { method: "POST" }),
    onMutate: () => useGlobalStore.getState().setError(undefined),
    onError: (error) => {
      useGlobalStore
        .getState()
        .setError(errorMessage(error, "Could not open the project :("));
    },
    onSuccess: (_data, projectId) => {
      qc.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(projectId),
      });
      //invalidate current fetch so it'll be refetched with the new sign in log
    },
  });
}
