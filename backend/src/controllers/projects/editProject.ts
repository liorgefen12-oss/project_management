import type { Context } from "koa";
import type { z } from "zod";
import { Entity } from "../../errorClasses.js";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import {
  getProjectByIdForUpdate,
  updateProject,
} from "../../database/queries/projects.js";
import {
  BadRequest,
  BadRequestError,
  BusinessRulesError,
  ConflictError,
  NotFoundError,
  RuleViolation,
} from "../../errorClasses.js";
import { messages } from "../../messages.js";
import type {
  idParamSchema,
  updateProjectSchema,
} from "../../schemas/schemas.js";

const PROJECT_NAME_UNIQUE_CONSTRAINT = "projects_name_key";
export async function editProject(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof updateProjectSchema>;
  };
  const changes = body;
  if (!Object.values(changes).some((value) => value !== undefined)) {
    throw new BadRequestError(BadRequest.nothingToUpdate);
  }
  const userId = ctx.state.userId;

  try {
    const project = await ctx.database.transaction().execute(async (trx) => {
      const current = await getProjectByIdForUpdate(trx, params.id); //get the current projectand lock it until transaction commits or rolls back
      if (!current) throw new NotFoundError(Entity.Project, params.id);
      if (current.completed) {
        throw new ConflictError(RuleViolation.ProjectCompleted);
      }
      const updated = await updateProject(trx, params.id, changes);
      // Same audit action as spending budget on a task
      if (updated.budget !== current.budget) {
        const actionId = await getAuditActionId(trx, "budget changed");
        await logAction(trx, userId, actionId, {
          projectId: params.id,
        });
      }
      if (
        updated.goals?.cost !== current.goals?.cost ||
        updated.goals?.steps !== current.goals?.steps
      ) {
        const actionId = await getAuditActionId(trx, "goals changed");
        await logAction(trx, userId, actionId, {
          projectId: params.id,
        });
      }
      return updated;
    });
    ctx.body = { message: messages[200].projectUpdatedSuccessfully, project };
  } catch (err: any) {
    if (
      err?.code === 23505 &&
      err?.constraint === PROJECT_NAME_UNIQUE_CONSTRAINT
    ) {
      throw new BusinessRulesError(RuleViolation.ProjectAlreadyExists);
    }
    throw err;
  }
}
