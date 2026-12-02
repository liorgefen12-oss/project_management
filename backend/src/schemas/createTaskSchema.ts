import { z } from "zod";
import { integer, uuid } from "./types.js";
import { messages } from "../messages.js";

const REQUIRED = messages[400].requiredField;
const OUT_OF_RANGE = messages[400].outOfRange;
const NAME_REQUIRED = messages[400].taskNameRequired;
const DESCRIPTION_REQUIRED = messages[400].taskDescriptionRequired;

const POSITIVE_INTEGER_REQUIRED = messages[400].positiveIntegerRequired;

// The position is assigned by the server (appended to the end of the board)
export const createTaskSchema = z
  .object({
    task_name: z
      .string({ error: NAME_REQUIRED })
      .trim()
      .min(1, NAME_REQUIRED)
      .max(50),
    description: z
      .string({ error: DESCRIPTION_REQUIRED })
      .trim()
      .min(1, DESCRIPTION_REQUIRED)
      .max(250),
    cost: integer().nonnegative(OUT_OF_RANGE),
    value: integer().nonnegative(OUT_OF_RANGE),
    steps: integer().positive(POSITIVE_INTEGER_REQUIRED),
    predecessor_ids: z.array(uuid).optional(),
    project: uuid,
  })
  .strict();

export const createTaskRequestSchema = z
  .object({ body: createTaskSchema })
  .strict();
