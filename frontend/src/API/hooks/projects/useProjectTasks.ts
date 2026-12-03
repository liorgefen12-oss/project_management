import { apiFetch } from "../../apiFetch";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { BoardTask } from "../../types";

export function useProjectTasks(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.tasks(projectId ?? ""),
    queryFn: () => apiFetch<BoardTask[]>(`/projects/${projectId}/tasks`),
    enabled: !!projectId,
  });
}

// Defined once (not inline), so TanStack only rebuilds the map when the tasks change
const toTasksById = (tasks: BoardTask[]) =>
  new Map(tasks.map((task) => [task.task_id, task]));

/** The same cached tasks as useProjectTasks, as a task id -> task map. */
export function useProjectTasksById(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.tasks(projectId ?? ""),
    queryFn: () => apiFetch<BoardTask[]>(`/projects/${projectId}/tasks`),
    enabled: !!projectId,
    select: toTasksById,
  });
}
