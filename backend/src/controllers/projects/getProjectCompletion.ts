import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import {
  getProjectCompletion as getProjectCompletionQuery,
} from "../../database/queries/allQueries.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../schemas/schemas.js";

export async function getProjectCompletion(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  const completion = await getProjectCompletionQuery(ctx.database, params.id);
  if (!completion) throw new NotFoundError(Entity.Project, params.id);
  ctx.body = completion;
  setHttpStatus(ctx, 200);
}
