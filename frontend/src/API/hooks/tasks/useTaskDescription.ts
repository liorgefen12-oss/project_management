import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../../apiCalls";
import { queryKeys } from "../../queryKeys";
import type { TaskDescription } from "../../types";

export function useTaskDescription(taskId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.tasks.description(taskId),
    queryFn: () => apiFetch<TaskDescription>(`/tasks/${taskId}/description`),
    enabled,
  });
}
