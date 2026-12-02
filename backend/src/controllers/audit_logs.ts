import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../functions/setCtxProperties.js";
import {
  getLogs,
  getLogsByProjectId,
  getLogsByProjectName,
} from "../database/queries/index.js";
import type {
  auditLogsRequestSchema,
  idParamSchema,
  projectNameQuerySchema,
} from "../schemas/schemas.js";

type IdParams = { params: z.infer<typeof idParamSchema> };
type ProjectNameQuery = { query: z.infer<typeof projectNameQuerySchema> };

export async function listLogs(ctx: Context) {
  const { query } = ctx.state.validated as z.infer<
    typeof auditLogsRequestSchema
  >;
  setCtxBody(ctx, 200, await getLogs(ctx.database, query.type));
}

export async function listLogsByProjectId(ctx: Context) {
  const { params } = ctx.state.validated as IdParams;
  setCtxBody(ctx, 200, await getLogsByProjectId(ctx.database, params.id));
}

export async function listLogsByProjectName(ctx: Context) {
  const { query } = ctx.state.validated as ProjectNameQuery;
  setCtxBody(ctx, 200, await getLogsByProjectName(ctx.database, query.name));
}
