import { z } from "zod";
import { createTaskSchema } from "./createTaskSchema.js";
import { idParamSchema } from "./idParamSchema.js";

// For edits, omit the project field and make the remaining fields optional.
// The controller rejects an empty update.
export const updateTaskSchema = createTaskSchema
  .omit({ project: true })
  .partial()
  .strict();

export const updateTaskRequestSchema = z
  .object({
    params: idParamSchema,
    body: updateTaskSchema,
  })
  .strict();
