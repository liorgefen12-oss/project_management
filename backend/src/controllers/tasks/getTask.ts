import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import { getTaskById } from "../../database/queries/index.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idParamSchema } from "../../schemas/schemas.js";

export async function getTask(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  const task = await getTaskById(ctx.database, params.id);
  if (!task) throw new NotFoundError(Entity.Task, params.id);
  setCtxBody(ctx, 200, task);
}
