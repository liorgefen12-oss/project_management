import { errorMessage } from "../API/apiErrorClass";
import type { BoardTask } from "../API/types";
import type { BoardActionContext, RunMutation } from "./contextInterfaces";

export function handleExecuteTask(
  taskId: string,
  ctx: BoardActionContext & {
    tasks: BoardTask[] | undefined;
    executeTask: RunMutation<string>;
  },
) {
  const task = ctx.tasks?.find((candidate) => candidate.task_id === taskId);
  const taskById = new Map<string, BoardTask>(
    (ctx.tasks ?? []).map((candidate) => [candidate.task_id, candidate]),
  );
  if (
    !task ||
    task.executed ||
    task.predecessor_ids.some(
      ({ predecessor_id }) => !taskById.get(predecessor_id)?.executed,
    )
  ) {
    return;
  }

  ctx.executeTask(taskId, {
    onError: (err) => {
      ctx.showMessage(
        "Task unavailable, could not be executed",
        errorMessage(err),
      );
    },
  });
}
