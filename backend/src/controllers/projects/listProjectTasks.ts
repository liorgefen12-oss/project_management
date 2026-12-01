import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { projectExists } from "../../database/queries/allQueries.js";
import { getProjectBoardTasks } from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { projectTasksRequestSchema } from "../../schemas/schemas.js";

export async function listProjectTasks(ctx: Context) {
  const { params, query } = ctx.state.validated as z.infer<
    typeof projectTasksRequestSchema
  >;
  ctx.body = await ctx.database.transaction().execute(async (trx) => {
    if (!(await projectExists(trx, params.id))) {
      throw new NotFoundError(Entity.Project, params.id);
    }
    const tasks = await getProjectBoardTasks(trx, params.id, query.executed);
    return tasks;
  });
  setHttpStatus(ctx, 200);
}
