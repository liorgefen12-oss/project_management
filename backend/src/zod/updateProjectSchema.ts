import { z } from "zod";
import { dbInteger } from "./types.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";

// For edits, every field is optional. A null goals value clears the current goals.
// expected_budget lets the server detect changes made since the client loaded the project.
export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    description: z.string().max(250).optional(),
    budget: dbInteger().nonnegative().optional(),
    goals: projectGoalsSchema.nullable().optional(),
    expected_budget: dbInteger().nonnegative().optional(),
  })
  .strict();
