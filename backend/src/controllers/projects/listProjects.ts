import type { Context } from "koa";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { getAllProjects } from "../../database/queries/allQueries.js";

export async function listProjects(ctx: Context) {
  ctx.body = await getAllProjects(ctx.database);
  setHttpStatus(ctx, 200);
}
