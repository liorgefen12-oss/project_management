import type { Context } from "koa";
import type { z } from "zod";
import { getProjectByName } from "../../database/queries/projects.js";
import { NotFoundError } from "../../errorClasses.js";
import type { projectNameRequestSchema } from "../../zod/schemas.js";

export async function getProjectByItsName(ctx: Context) {
  const { query } = ctx.state.validated as z.infer<typeof projectNameRequestSchema>;
  const project = await getProjectByName(ctx.database, query.name);
  if (!project) throw new NotFoundError("Project");
  ctx.body = project;
}
