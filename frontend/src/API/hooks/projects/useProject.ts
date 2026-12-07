import { apiFetch } from "../../apiCalls";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { Project, ProjectProperties } from "../../types";

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.detail(projectId ?? ""),
    queryFn: () => apiFetch<Project>(`/projects/${projectId}`),
    enabled: !!projectId, //run query only if projectId is true, not undefined or null
  });
}

export function useProjectProperties(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.properties(projectId ?? ""),
    queryFn: () =>
      apiFetch<ProjectProperties>(`/projects/${projectId}/properties`),
    enabled: !!projectId,
  });
}

// GET /projects/:id/name responds with { name }; the hook returns just the name string
export function useProjectNameById(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.name(projectId ?? ""),
    queryFn: () => apiFetch<{ name: string }>(`/projects/${projectId}/name`),
    select: (data) => data.name,
    enabled: !!projectId, //run query only if projectId is true, not undefined or null
  });
}
