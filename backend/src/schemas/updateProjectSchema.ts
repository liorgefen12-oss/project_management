import { z } from "zod";
import { integer } from "./types.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";
import { idParamSchema } from "./idParamSchema.js";
import { messages } from "../messages.js";

const REQUIRED = messages[400].requiredField;
const OUT_OF_RANGE = messages[400].outOfRange;
const PROJECT_DESCRIPTION_REQUIRED = messages[400].projectDescriptionRequired;

// For edits, every field is optional. A null goals value clears the current goals.
export const updateProjectSchema = z
  .object({
    name: z
      .string({ error: REQUIRED })
      .trim()
      .min(1, REQUIRED)
      .max(50)
      .optional(),
    description: z
      .string({ error: PROJECT_DESCRIPTION_REQUIRED })
      .trim()
      .min(1, PROJECT_DESCRIPTION_REQUIRED)
      .max(250)
      .optional(),
    budget: integer().nonnegative(OUT_OF_RANGE).optional(),
    goals: projectGoalsSchema.nullable().optional(),
  })
  .strict();

export const updateProjectRequestSchema = z
  .object({
    params: idParamSchema,
    body: updateProjectSchema,
  })
  .strict();
