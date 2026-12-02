import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import { projectExists } from "../../database/queries/index.js";
import { getProjectBoardTasks } from "../../database/queries/index.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { projectTasksRequestSchema } from "../../schemas/schemas.js";

export async function listProjectTasks(ctx: Context) {
  const { params, query } = ctx.state.validated as z.infer<
    typeof projectTasksRequestSchema
  >;
  const tasks = await ctx.database.transaction().execute(async (trx) => {
    if (!(await projectExists(trx, params.id))) {
      throw new NotFoundError(Entity.Project, params.id);
    }
    return getProjectBoardTasks(trx, params.id, query.executed);
  });
  setCtxBody(ctx, 200, tasks);
}
