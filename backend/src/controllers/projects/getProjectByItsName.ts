import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { getProjectByName } from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { projectNameRequestSchema } from "../../schemas/schemas.js";

export async function getProjectByItsName(ctx: Context) {
  const { query } = ctx.state.validated as z.infer<
    typeof projectNameRequestSchema
  >;
  const project = await getProjectByName(ctx.database, query.name);
  if (!project) throw new NotFoundError(Entity.Project);
  ctx.body = project;
  setHttpStatus(ctx, 200);
}
