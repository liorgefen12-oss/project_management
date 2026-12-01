import { z } from "zod";
import { integer } from "./types.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";

// For edits, every field is optional. A null goals value clears the current goals.
export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    description: z
      .string()
      .trim()
      .min(1, "Project description is required")
      .max(250)
      .optional(),
    budget: integer().nonnegative().optional(),
    goals: projectGoalsSchema.nullable().optional(),
  })
  .strict();
