import type { Context } from "koa";
import type { z } from "zod";
import {
  getTaskById,
  getTaskAllPredecessors,
} from "../../database/queries/tasks.js";
import { NotFoundError } from "../../errorClasses.js";
import type { idParamSchema } from "../../zod/schemas.js";

export async function getTaskPredecessors(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  const task = await getTaskById(ctx.database, params.id);
  if (!task) throw new NotFoundError("Task", params.id);
  ctx.body = await getTaskAllPredecessors(ctx.database, params.id);
}
