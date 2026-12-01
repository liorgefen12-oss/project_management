import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { getProjectById } from "../../database/queries/projects.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../schemas/schemas.js";
import { getAllProjects } from "../../database/queries/projects.js";
import { getProjectByName } from "../../database/queries/allQueries.js";

export async function getProject(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;

  const project = await getProjectById(ctx.database, params.id);
  if (!project) throw new NotFoundError(Entity.Project, params.id);
  ctx.body = project;
  setHttpStatus(ctx, 200);
}

export async function listProjects(ctx: Context) {
  ctx.body = await getAllProjects(ctx.database);
  setHttpStatus(ctx, 200);
}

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
