import type { Context } from "koa";
import type { z } from "zod";
import { logAction } from "../../database/queries/audit_logs.js";
import {
  getProjectByIdForUpdate,
  updateProject,
} from "../../database/queries/projects.js";
import { ACTION_IDS } from "../../database/actionIDs.js";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import {
  BadRequestError,
  ConflictError,
  Entity,
  NotFoundError,
} from "../../errorClasses.js";
import { messages } from "../../messages.js";
import type {
  idParamSchema,
  updateProjectSchema,
} from "../../schemas/schemas.js";

function goalsChanged(
  before: { cost: number | null; steps: number | null } | null,
  after: { cost: number | null; steps: number | null } | null,
) {
  return before?.cost !== after?.cost || before?.steps !== after?.steps;
}

export async function editProject(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof updateProjectSchema>;
  };
  if (!Object.values(body).some((value) => value !== undefined)) {
    throw new BadRequestError("nothingToUpdate");
  }

  const project = await ctx.database.transaction().execute(async (trx) => {
    const current = await getProjectByIdForUpdate(trx, params.id);
    if (!current) throw new NotFoundError(Entity.Project, params.id);
    if (current.completed) throw new ConflictError("projectCompleted");

    const updated = await updateProject(trx, params.id, body);
    const changed =
      updated.name !== current.name ||
      updated.description !== current.description ||
      updated.budget !== current.budget ||
      goalsChanged(current.goals, updated.goals);

    if (changed) {
      await logAction(trx, ctx.state.userId, ACTION_IDS.PROJECT_UPDATED, {
        projectId: params.id,
      });
    }
    return updated;
  });

  ctx.body = { message: messages[200].projectUpdatedSuccessfully, project };
  setHttpStatus(ctx, 200);
}
