import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import { getProjectCompletion as getProjectCompletionQuery } from "../../database/queries/index.js";
import { Entity, NotFoundError } from "../../errorClasses.js";
import type { idRequestSchema } from "../../schemas/schemas.js";

export async function getProjectCompletion(ctx: Context) {
  const { params } = ctx.state.validated as z.infer<typeof idRequestSchema>;
  const completion = await getProjectCompletionQuery(ctx.database, params.id);
  if (!completion) throw new NotFoundError(Entity.Project, params.id);
  setCtxBody(ctx, 200, completion);
}
