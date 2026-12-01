import { z } from "zod";
import { integer } from "./types.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    description: z
      .string()
      .trim()
      .min(1, "Project description is required")
      .max(250),
    budget: integer().nonnegative(),
    goals: projectGoalsSchema.optional(),
  })
  .strict();
