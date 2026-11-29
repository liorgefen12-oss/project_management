import { z } from "zod";
import { messages } from "../messages.js";
import { createTaskSchema } from "./createTaskSchema.js";

// For edits, every field is optional, but at least one must be present
export const updateTaskSchema = createTaskSchema
  .omit({ project: true })
  .partial()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    messages[400].nothingToUpdate,
  )
  .strict();
