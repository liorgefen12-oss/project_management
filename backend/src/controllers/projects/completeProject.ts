import type { Context } from "koa";
import type { z } from "zod";
import {
  areAllProjectTasksExecuted,
  getAuditActionId,
  getProjectByIdForUpdate,
  logAction,
  markProjectCompleted,
  refreshProjectGoalsMet,
} from "../../database/queries/allQueries.js";
import {
  ConflictError,
  Entity,
  NotFoundError,
  RuleViolation,
} from "../../errorClasses.js";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import type { idRequestSchema } from "../../schemas/schemas.js";

export async function completeProject(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  await ctx.database.transaction().execute(async (trx) => {
    const project = await getProjectByIdForUpdate(trx, params.id);
    if (!project) throw new NotFoundError(Entity.Project, params.id);
    if (project.completed) return;
    if (!(await areAllProjectTasksExecuted(trx, params.id))) {
      throw new ConflictError(RuleViolation.ProjectTasksNotExecuted);
    }
    await refreshProjectGoalsMet(trx, params.id);
    await markProjectCompleted(trx, params.id);
    const actionId = await getAuditActionId(trx, "project completed");
    await logAction(trx, ctx.state.userId, actionId, {
      projectId: params.id,
    });
  });
  ctx.body = { project_id: params.id, completed: true, can_complete: true };
  setHttpStatus(ctx, 200);
}
