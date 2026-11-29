import { z } from "zod";
import { dbInteger } from "./schemaHelpers.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    description: z.string().max(250),
    budget: dbInteger().nonnegative(),
    goals: projectGoalsSchema.optional(),
  })
  .strict();
