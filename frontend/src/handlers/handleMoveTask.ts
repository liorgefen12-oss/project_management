import { errorMessage } from "../API/apiErrorClass";
import type { BoardActionContext, RunMutation } from "./contextInterfaces";

export function handleMoveTask(
  taskId: string,
  position: number,
  ctx: BoardActionContext & {
    moveTask: RunMutation<{ taskId: string; position: number }>;
  },
) {
  ctx.moveTask(
    //{input, options}
    { taskId: taskId, position: position },
    {
      onError: (err) => {
        ctx.showMessage("Order unavailable", errorMessage(err));
      },
    },
  );
}
