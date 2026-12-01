import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { insertProject } from "../../database/queries/allQueries.js";
import type { createProjectSchema } from "../../schemas/schemas.js";

export async function createProject(ctx: Context) {
  const { body } = ctx.state.validated as {
    body: z.infer<typeof createProjectSchema>;
  };

  ctx.body = await insertProject(ctx.database, { ...body, value: 0 });
  setHttpStatus(ctx, 201);
}
