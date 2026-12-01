import type { Context } from "koa";
import type { z } from "zod";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/allQueries.js";
import {
  getProjectByIdForUpdate,
  refreshGoals,
} from "../../database/queries/allQueries.js";
import {
  getProjectBoardTasks,
  insertTask,
} from "../../database/queries/allQueries.js";

import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { ACTION_IDS } from "../../database/actionIDs.js";
import { ConflictError, Entity, NotFoundError } from "../../errorClasses.js";
import type { createTaskSchema } from "../../schemas/schemas.js";
import {
  validatePredecessors,
  validatePredecessorOrder,
} from "./validatePredecessors.js";

export async function createTask(ctx: Context) {
  const { body } = ctx.state.validated as {
    body: z.infer<typeof createTaskSchema>;
  };

  const { predecessor_ids = [], ...fields } = body;
  ctx.body = await ctx.database.transaction().execute(async (trx) => {
    const project = await getProjectByIdForUpdate(trx, fields.project);
    if (!project) {
      throw new NotFoundError(Entity.Project, fields.project);
    }
    if (project.completed) throw new ConflictError("projectCompleted");
    await validatePredecessors(ctx, trx, fields.project, predecessor_ids);
    const board = await getProjectBoardTasks(trx, fields.project);
    // Append to the end of the board; the project lock keeps this race-free
    const position =
      board.reduce((max, boardTask) => Math.max(max, boardTask.position), 0) +
      1;
    const task = { ...fields, position };
    validatePredecessorOrder(ctx, board, task.position, predecessor_ids);
    const inserted = await insertTask(trx, task, predecessor_ids);
    await refreshGoals(trx, task.project);

    await logAction(trx, ctx.state.userId, ACTION_IDS.TASK_CREATED, {
      projectId: inserted.project,
      taskId: inserted.task_id,
    });
    return inserted;
  });
  setHttpStatus(ctx, 201);
}
