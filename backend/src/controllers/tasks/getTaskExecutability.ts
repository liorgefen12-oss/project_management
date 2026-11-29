import type { Context } from "koa";
import type { z } from "zod";
import { getTaskById } from "../../database/queries/tasks.js";
import { canExecuteTask } from "../../functions/businessRules/taskExecutionRules.js";
import { NotFoundError } from "../../errorClasses.js";
import type { idParamSchema } from "../../zod/schemas.js";

export async function getTaskExecutability(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  const task = await getTaskById(ctx.database, params.id);
  if (!task) throw new NotFoundError("Task", params.id);

  const check = await canExecuteTask(ctx.database, task);
  ctx.body = check.executable;
}
