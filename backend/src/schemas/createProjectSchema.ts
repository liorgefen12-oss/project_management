import { z } from "zod";
import { integer } from "./types.js";
import { projectGoalsSchema } from "./projectGoalsSchema.js";
import { messages } from "../messages.js";

const NAME_REQUIRED = messages[400].projectNameRequired;
const OUT_OF_RANGE = messages[400].outOfRange;
const PROJECT_DESCRIPTION_REQUIRED = messages[400].projectDescriptionRequired;

export const createProjectSchema = z
  .object({
    name: z
      .string({ error: NAME_REQUIRED })
      .trim()
      .min(1, NAME_REQUIRED)
      .max(50),
    description: z
      .string({ error: PROJECT_DESCRIPTION_REQUIRED })
      .trim()
      .min(1, PROJECT_DESCRIPTION_REQUIRED)
      .max(250),
    budget: integer().nonnegative(OUT_OF_RANGE),
    goals: projectGoalsSchema.optional(),
  })
  .strict();

export const createProjectRequestSchema = z
  .object({
    body: createProjectSchema,
  })
  .strict();
