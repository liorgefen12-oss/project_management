import type { Context } from "koa";
import type { z } from "zod";
import { setCtxBody } from "../../functions/setCtxProperties.js";
import { insertProject } from "../../database/queries/index.js";
import type { createProjectSchema } from "../../schemas/schemas.js";

export async function createProject(ctx: Context) {
  const { body } = ctx.state.validated as {
    body: z.infer<typeof createProjectSchema>;
  };

  setCtxBody(ctx, 201, await insertProject(ctx.database, { ...body, value: 0 }));
}
