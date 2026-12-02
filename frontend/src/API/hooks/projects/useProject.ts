import { apiFetch } from "../../apiFetch";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { Project } from "../../types";

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.detail(projectId ?? ""),
    queryFn: () => apiFetch<Project>(`/projects/${projectId}`),
    enabled: !!projectId, //run query only if projectId is true, not undefined or null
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
