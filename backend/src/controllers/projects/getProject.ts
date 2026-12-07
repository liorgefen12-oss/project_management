import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../schemas/index.js";
import {
  getProjectByName,
  getAllProjects,
  getProjectById,
  getProjectNameById,
  getProjectProperties as queryProjectProperties,
} from "../../database/queries/index.js";
import type { projectNameRequestSchema } from "../../schemas/index.js";

export async function getProject(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;

  const project = await getProjectById(ctx.database, params.id);
  if (!project) throw new NotFoundError(Entity.Project, params.id);
  setCtxBody(ctx, 200, project);
}

export async function getProjectProperties(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  const properties = await queryProjectProperties(ctx.database, params.id);
  if (!properties) throw new NotFoundError(Entity.Project, params.id);
  setCtxBody(ctx, 200, properties);
}

export async function getProjectNameByItsId(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  const name = await getProjectNameById(ctx.database, params.id);
  if (!name) throw new NotFoundError(Entity.Project);
  setCtxBody(ctx, 200, name);
}

export async function listProjects(ctx: Context) {
  setCtxBody(ctx, 200, await getAllProjects(ctx.database));
}

export async function getProjectByItsName(ctx: Context) {
  const { query } = ctx.state.validated as z.infer<
    typeof projectNameRequestSchema
  >;
  const project = await getProjectByName(ctx.database, query.name);
  if (!project) throw new NotFoundError(Entity.Project);
  setCtxBody(ctx, 200, project);
}
