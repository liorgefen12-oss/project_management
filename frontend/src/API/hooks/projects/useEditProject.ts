import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { EditProjectInput, EditProjectResponse } from "../../types";

export function useEditProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      changes,
    }: {
      projectId: string;
      changes: EditProjectInput;
    }) =>
      apiMutation<EditProjectResponse>(projectId, `/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onError: (_error, { projectId }) => {
      // e.g. 409 "budget changed meanwhile": show the current values next time the form opens
      qc.invalidateQueries({ queryKey: queryKeys.projects.detail(projectId) });
    },
    onSuccess: ({ project }) => {
      qc.setQueryData(queryKeys.projects.detail(project.project_id), project);
      qc.invalidateQueries({
        queryKey: queryKeys.projects.properties(project.project_id),
      });
      // The name shows up in the project dropdown
      qc.invalidateQueries({ queryKey: queryKeys.projects.list() });
      // Budget and goal changes are written to the audit log as project updates
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
    },
  });
}
