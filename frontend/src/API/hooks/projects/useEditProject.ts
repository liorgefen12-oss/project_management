import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { EditProjectInput, EditProjectResponse } from "../../types";
import { useState } from "react";
import { errorMessage } from "../../ErrorClasses";

export function useEditProject() {
  const qc = useQueryClient();
  const [errorText, setErrorText] = useState<string | null>(null);
  const mutation = useMutation({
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
    onMutate: () => setErrorText(null),
    onError: (error, { projectId }) => {
      setErrorText(errorMessage(error));
      // e.g. 409 "budget changed meanwhile": show the current values next time the form opens
      qc.invalidateQueries({
        queryKey: queryKeys.projects.detail(projectId),
        exact: true,
      });
    },
    onSuccess: ({ project }, { changes }) => {
      qc.setQueryData(queryKeys.projects.detail(project.project_id), project);
      if (changes.budget !== undefined) {
        qc.invalidateQueries({
          queryKey: queryKeys.projects.properties(project.project_id),
        });
      }
      if (changes.name !== undefined) {
        qc.invalidateQueries({ queryKey: queryKeys.projects.list() });
      }
      // Budget and goal changes are written to the audit log as project updates
      qc.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(project.project_id),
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
