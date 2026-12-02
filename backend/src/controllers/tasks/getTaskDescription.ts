import type { Context } from "koa";
import type { z } from "zod";
import { getTaskDescriptionByTaskId } from "../../database/queries/index.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import type { idRequestSchema } from "../../schemas/schemas.js";

export async function getTaskDescription(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  const task = await getTaskDescriptionByTaskId(ctx.database, params.id);
  if (!task) throw new NotFoundError(Entity.Task, params.id);
  setCtxBody(ctx, 200, task);
}
