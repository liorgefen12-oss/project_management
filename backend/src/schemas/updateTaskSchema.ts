import { createTaskSchema } from "./createTaskSchema.js";

// For edits, omit the project field and make the remaining fields optional.
// The controller rejects an empty update.
export const updateTaskSchema = createTaskSchema
  .omit({ project: true })
  .partial()
  .strict();
