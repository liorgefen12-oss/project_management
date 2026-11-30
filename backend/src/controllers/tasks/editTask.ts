import type { Context } from "koa";
import type { z } from "zod";
import {
  getTaskById,
  getTaskByIdForUpdate,
  getProjectBoardTasks,
  lockProjectTaskChanges,
  updateTask,
} from "../../database/queries/tasks.js";
import { ConflictError, NotFoundError } from "../../errorClasses.js";
import { messages } from "../../messages.js";
import type { idParamSchema, updateTaskSchema } from "../../zod/schemas.js";
import { validatePredecessors, validatePredecessorOrder } from "./validatePredecessors.js";

export async function editTask(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof updateTaskSchema>;
  };
  if (!Object.values(body).some((value) => value !== undefined)) {
    ctx.throw(400, messages[400].nothingToUpdate);
  }
  const initialTask = await getTaskById(ctx.database, params.id);
  if (!initialTask) throw new NotFoundError("Task", params.id);

  const task = await ctx.database.transaction().execute(async (trx) => {
    await lockProjectTaskChanges(trx, initialTask.project);
    const currentTask = await getTaskByIdForUpdate(trx, params.id);
    if (!currentTask) throw new NotFoundError("Task", params.id);
    if (currentTask.executed)
      throw new ConflictError(messages[409].executedTaskReadOnly);
    const { predecessor_ids, ...changes } = body;
    if (predecessor_ids !== undefined) {
      await validatePredecessors(
        ctx,
        trx,
        currentTask.project,
        predecessor_ids,
        params.id,
      );
      const board = await getProjectBoardTasks(trx, currentTask.project);
      validatePredecessorOrder(
        ctx,
        board,
        currentTask.position,
        predecessor_ids,
      );
    }
    return updateTask(trx, params.id, changes, predecessor_ids);
  });
  ctx.body = { message: messages[200].taskUpdatedSuccessfully, task };
}
