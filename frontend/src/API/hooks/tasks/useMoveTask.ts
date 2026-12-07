import { apiMutation } from "../../apiCalls";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../queryKeys";
import type { MoveTaskResponse } from "../../types";
import { errorMessage } from "../../../ErrorClasses";
import { useBoardMessageStore } from "../../../store/useBoardMessageStore";

export function useMoveTask(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, position }: { taskId: string; position: number }) =>
      apiMutation<MoveTaskResponse>(projectId, `/tasks/${taskId}/position`, {
        method: "PATCH",
        body: JSON.stringify({ position }),
      }),
    onError: (error) => {
      useBoardMessageStore.getState().showMessage(
        "Order unavailable",
        errorMessage(error),
      );
    },
    onSuccess: ({ tasks }) => {
      //save in cache
      client.setQueryData(queryKeys.projects.tasks(projectId), tasks);
      client.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}
