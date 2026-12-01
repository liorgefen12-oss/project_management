import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { logAction } from "../../database/queries/allQueries.js";
import { projectExists } from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../schemas/schemas.js";
import { ACTION_IDS } from "../../database/actionIDs.js";

export async function logProjectSignIn(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  await ctx.database.transaction().execute(async (trx) => {
    if (!(await projectExists(trx, params.id))) {
      throw new NotFoundError(Entity.Project, params.id);
    }

    await logAction(trx, ctx.state.userId, ACTION_IDS.PROJECT_SIGN_IN, {
      projectId: params.id,
    });
  });
  setHttpStatus(ctx, 204);
}

export async function logProjectSignOut(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  await ctx.database.transaction().execute(async (trx) => {
    if (!(await projectExists(trx, params.id))) {
      throw new NotFoundError(Entity.Project, params.id);
    }
    await logAction(trx, ctx.state.userId, ACTION_IDS.PROJECT_SIGN_OUT, {
      projectId: params.id,
    });
  });
  setHttpStatus(ctx, 204);
}

export async function signInToProject(ctx: Context) {
  await logProjectSignIn(ctx);
}

export async function signOutOfProject(ctx: Context) {
  await logProjectSignOut(ctx);
}
