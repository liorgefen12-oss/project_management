import type { Context } from "koa";
import type { z } from "zod";
import { getTaskDescriptionByTaskId } from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import type { idRequestSchema } from "../../schemas/schemas.js";

export async function getTaskDescription(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  const task = await getTaskDescriptionByTaskId(ctx.database, params.id);
  if (!task) throw new NotFoundError(Entity.Task, params.id);
  ctx.body = task;
  setHttpStatus(ctx, 200);
}
