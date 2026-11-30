import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import {
  getTaskByIdForUpdate,
  getProjectBoardTasks,
  getProjectByIdForUpdate,
  updateTask,
} from "../../database/queries/allQueries.js";
import {
  ConflictError,
  Entity,
  NotFoundError,
  BadRequest,
  RuleViolation,
  BadRequestError,
} from "../../errorClasses.js";
import { messages } from "../../messages.js";
import type { idParamSchema, updateTaskSchema } from "../../schemas/schemas.js";
import {
  validatePredecessors,
  validatePredecessorOrder,
} from "./validatePredecessors.js";

export async function editTask(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof updateTaskSchema>;
  };
  if (!Object.values(body).some((value) => value !== undefined)) {
    throw new BadRequestError(BadRequest.nothingToUpdate);
  }

  const task = await ctx.database.transaction().execute(async (trx) => {
    const currentTask = await getTaskByIdForUpdate(trx, params.id);
    if (!currentTask) throw new NotFoundError(Entity.Task, params.id);
    const project = await getProjectByIdForUpdate(trx, currentTask.project);
    if (!project) throw new NotFoundError(Entity.Project, currentTask.project);
    if (project.completed) {
      throw new ConflictError(RuleViolation.ProjectCompleted);
    }
    if (currentTask.executed)
      throw new ConflictError(RuleViolation.ExecutedTaskReadOnly);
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
  setHttpStatus(ctx, 200);
}
