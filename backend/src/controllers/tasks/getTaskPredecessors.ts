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
  const task = await getTaskById(ctx.database, params.id);
  if (!task) throw new NotFoundError(Entity.Task, params.id);
  ctx.body = await getTaskAllPredecessors(ctx.database, params.id);
  setHttpStatus(ctx, 200);
}
