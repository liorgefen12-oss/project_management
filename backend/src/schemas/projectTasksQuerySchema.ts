import { z } from "zod";

import { idParamSchema } from "./idParamSchema.js";

export const projectTasksQuerySchema = z
  .object({
    executed: z.boolean().optional(),
  })
  .strict();

export const projectTasksRequestSchema = z
  .object({
    params: idParamSchema,
    query: projectTasksQuerySchema,
  })
  .strict();
