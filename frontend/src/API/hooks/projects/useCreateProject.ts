import { apiFetch } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { CreateProjectInput, Project } from "../../types";
import { useState } from "react";
import { errorMessage } from "../../../ErrorClasses";

export function useCreateProject() {
  const qc = useQueryClient();
  const [errorText, setErrorText] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (project: CreateProjectInput) =>
      apiFetch<Project>("/projects", {
        method: "POST",
        body: JSON.stringify(project),
      }),
    onMutate: () => setErrorText(null),
    onError: (error) => setErrorText(errorMessage(error)),
    onSuccess: (project) => {
      qc.setQueryData(queryKeys.projects.detail(project.project_id), project);
      qc.invalidateQueries({ queryKey: queryKeys.projects.list() });
      //invalidate all projects' cache (automatically refetched)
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
