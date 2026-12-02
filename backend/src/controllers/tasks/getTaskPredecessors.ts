import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import {
  getTaskById,
  getTaskAllPredecessors,
} from "../../database/queries/index.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idParamSchema } from "../../schemas/schemas.js";

export async function getTaskPredecessors(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  const predecessors = await ctx.database.transaction().execute(async (trx) => {
    const task = await getTaskById(trx, params.id);
    if (!task) throw new NotFoundError(Entity.Task, params.id);
    return getTaskAllPredecessors(trx, params.id);
  });
  setCtxBody(ctx, 200, predecessors);
}
