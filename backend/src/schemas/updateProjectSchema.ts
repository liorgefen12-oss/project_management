import { z } from "zod";
import { integer } from "./types.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";
import { idParamSchema } from "./idParamSchema.js";
import { messages } from "../messages.js";
const NAME_REQUIRED = messages[400].projectNameRequired;
const OUT_OF_RANGE = messages[400].outOfRange;
const INVALID_UUID = messages[400].invalidUuid;

// For edits, every field is optional. A null goals value clears the current goals.
export const updateProjectSchema = z
  .object({
    name: z
      .string({ error: NAME_REQUIRED })
      .trim()
      .min(1, NAME_REQUIRED)
      .max(50)
      .optional(),
    description: z
      .string({ error: messages[400].projectDescriptionRequired })
      .trim()
      .min(1, messages[400].projectDescriptionRequired)
      .max(250)
      .optional(),
    budget: integer().nonnegative(messages[400].outOfRange).optional(),
    goals: projectGoalsSchema.nullable().optional(),
  })
  .strict();

export const updateProjectRequestSchema = z
  .object({
    params: idParamSchema,
    body: updateProjectSchema,
  })
  .strict();
