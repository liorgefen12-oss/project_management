import { z } from "zod";
import { dbInteger } from "./schemaHelpers.js";
import { createProjectSchema } from "./createProjectSchema.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";

// For edits, every field is optional (goals: null clears them), but at least one must be present.
// expected_budget is the budget the client last saw; a budget edit is rejected if it has changed since.
export const updateProjectSchema = createProjectSchema
  .extend({ goals: projectGoalsSchema.nullable() })
  .partial()
  .extend({ expected_budget: dbInteger().nonnegative().optional() })
  .strict();
