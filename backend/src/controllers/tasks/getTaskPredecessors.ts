import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import {
  getTaskById,
  getTaskAllPredecessors,
} from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idParamSchema } from "../../schemas/schemas.js";

export async function getTaskPredecessors(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  ctx.body = await ctx.database.transaction().execute(async (trx) => {
    const task = await getTaskById(trx, params.id);
    if (!task) throw new NotFoundError(Entity.Task, params.id);
    return getTaskAllPredecessors(trx, params.id);
  });
  setHttpStatus(ctx, 200);
}
