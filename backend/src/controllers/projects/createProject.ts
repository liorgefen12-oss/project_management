import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import { insertProject } from "../../database/queries/allQueries.js";
import { ConflictError } from "../../errorClasses.js";
import { messages } from "../../messages.js";
import type { createProjectSchema } from "../../schemas/schemas.js";

import { UNIQUE_CONSTRAINT } from "../../database/errorCodes.js";

export async function createProject(ctx: Context) {
  const { body } = ctx.state.validated as {
    body: z.infer<typeof createProjectSchema>;
  };

  try {
    ctx.body = await insertProject(ctx.database, { ...body, value: 0 });
    setHttpStatus(ctx, 201);
  } catch (err: any) {
    if (
      err?.code === UNIQUE_CONSTRAINT &&
      err?.constraint === "projects_name_key"
    ) {
      throw new ConflictError("project already exists");
    }
    throw err;
  }
}
