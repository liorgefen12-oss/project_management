import { z } from "zod";
import { createProjectSchema } from "./createProjectSchema.js";

export const createProjectRequestSchema = z
  .object({
    body: createProjectSchema,
  })
  .strict();
