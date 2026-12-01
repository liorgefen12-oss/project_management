import type { Context } from "koa";
import type { z } from "zod";
import { Entity } from "../../errorClasses.js";
import { logAction } from "../../database/queries/audit_logs.js";
import {
  getProjectByIdForUpdate,
  updateProject,
} from "../../database/queries/projects.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../errorClasses.js";
import type {
  idParamSchema,
  updateProjectSchema,
} from "../../schemas/schemas.js";

import { ACTION_IDS } from "../../database/actionIDs.js";

export async function editProject(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof updateProjectSchema>;
  };
  const changes = body;
  if (!Object.values(changes).some((value) => value !== undefined)) {
    throw new BadRequestError("nothingToUpdate");
  }
  const userId = ctx.state.userId;

  const project = await ctx.database.transaction().execute(async (trx) => {
    const current = await getProjectByIdForUpdate(trx, params.id); //get the current project and lock it until transaction commits or rolls back
    if (!current) throw new NotFoundError(Entity.Project, params.id);
    if (current.completed) {
      throw new ConflictError("projectCompleted");
    }
    if (!(changes.description ?? current.description).trim()) {
      throw new BadRequestError("projectDescriptionRequired");
    }
    const updated = await updateProject(trx, params.id, changes);
    if (
      updated.budget !== current.budget ||
      updated.goals?.cost !== current.goals?.cost ||
      updated.goals?.steps !== current.goals?.steps
    ) {
      await logAction(trx, userId, ACTION_IDS.PROJECT_UPDATED, {
        projectId: params.id,
      });
    }
    return updated;
  });
  ctx.body = { message: "Project updated successfully", project };
}
