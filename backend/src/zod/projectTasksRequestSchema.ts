import { z } from "zod";
import { idParamSchema } from "./idParamSchema.js";
import { projectTasksQuerySchema } from "./projectTasksQuerySchema.js";

export const projectTasksRequestSchema = z
  .object({
    params: idParamSchema,
    query: projectTasksQuerySchema,
  })
  .strict();
