import type { Context } from "koa";
import type { z } from "zod";
import { getProjectById } from "../../database/queries/projects.js";
import { NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../zod/schemas.js";

export async function getProject(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;

  const project = await getProjectById(ctx.database, params.id);
  if (!project) throw new NotFoundError("Project", params.id);
  ctx.body = project;
}
