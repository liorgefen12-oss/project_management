import { z } from "zod";
import { idParamSchema } from "./idParamSchema.js";
import { updateTaskSchema } from "./updateTaskSchema.js";

export const updateTaskRequestSchema = z
  .object({
    params: idParamSchema,
    body: updateTaskSchema,
  })
  .strict();
