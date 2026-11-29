import type { Context } from "koa";
import type { z } from "zod";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import { projectExists } from "../../database/queries/projects.js";
import { NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../zod/schemas.js";

export async function logProjectVisit(
  ctx: Context,
  actionName: "project sign in" | "project sign out",
) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  if (!(await projectExists(ctx.database, params.id))) {
    throw new NotFoundError("Project", params.id);
  }
  const actionId = await getAuditActionId(ctx.database, actionName);
  await logAction(ctx.database, ctx.state.userId, actionId, {
    projectId: params.id,
  });
  ctx.status = 204;
}
