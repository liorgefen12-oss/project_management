import type { Context } from "koa";
import type { z } from "zod";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import {
  getProjectByIdForUpdate,
  updateProject,
} from "../../database/queries/projects.js";
import { ConflictError, NotFoundError } from "../../errorClasses.js";
import { messages } from "../../messages.js";
import type { idParamSchema, updateProjectSchema } from "../../zod/schemas.js";

export async function editProject(ctx: Context) {
  const { params, body } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
    body: z.infer<typeof updateProjectSchema>;
  };
  const { expected_budget, ...changes } = body;
  if (!Object.values(changes).some((value) => value !== undefined)) {
    ctx.throw(400, messages[400].nothingToUpdate);
  }
  if (expected_budget !== undefined && changes.budget === undefined) {
    ctx.throw(400, messages[400].expectedBudgetWithoutBudget);
  }
  const userId = ctx.state.userId;

  try {
    const project = await ctx.database.transaction().execute(async (trx) => {
      const current = await getProjectByIdForUpdate(trx, params.id); //get the current projectand lock it until transaction commits or rolls back
      if (!current) throw new NotFoundError("Project", params.id);
      // Budget is an absolute value: don't overwrite spending that happened after the client loaded it
      if (expected_budget !== undefined && expected_budget !== current.budget) {
        throw new ConflictError(messages[409].budgetChangedMeanwhile);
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
    if (err?.code === "23505") {
      throw new ConflictError(messages[409].projectAlreadyExists);
    }
    throw err;
  }
}
