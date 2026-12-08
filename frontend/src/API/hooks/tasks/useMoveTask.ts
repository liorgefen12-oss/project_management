import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { MoveTaskResponse, Task } from "../../types";
import { errorMessage } from "../../ErrorClasses";
import { useBoardMessageStore } from "../../../stores/useBoardMessageStore";

export function useMoveTask(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, position }: { taskId: string; position: number }) =>
      apiMutation<MoveTaskResponse>(projectId, `/tasks/${taskId}/position`, {
        method: "PATCH",
        body: JSON.stringify({ position }),
      }),
    onError: (error) => {
      useBoardMessageStore
        .getState()
        .showMessage("Order unavailable", errorMessage(error));
    },
    onSuccess: ({ message, tasks }, { taskId }) => {
      //message += `task: ${taskId} `;
      useBoardMessageStore.getState().showMessage("Task moved successfuly", "");
      //save in cache
      client.setQueryData(queryKeys.projects.tasks(projectId), tasks);
      tasks.forEach(({ task_id, position }) => {
        const queryKey = queryKeys.tasks.detail(task_id);
        const cachedTask = client.getQueryData<Task>(queryKey);
        if (cachedTask && cachedTask.position !== position) {
          client.setQueryData(queryKey, { ...cachedTask, position });
        }
      });
      client.invalidateQueries({
        queryKey: queryKeys.auditLogs.byProjectId(projectId),
      });
    },
  });
}
