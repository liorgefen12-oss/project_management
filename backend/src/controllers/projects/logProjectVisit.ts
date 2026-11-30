import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/allQueries.js";
import { projectExists } from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../schemas/schemas.js";

export async function logProjectVisit(
  ctx: Context,
  actionName: "project sign in" | "project sign out",
) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  if (!(await projectExists(ctx.database, params.id))) {
    throw new NotFoundError(Entity.Project, params.id);
  }
  const actionId = await getAuditActionId(ctx.database, actionName);
  await logAction(ctx.database, ctx.state.userId, actionId, {
    projectId: params.id,
  });
  setHttpStatus(ctx, 204);
}
