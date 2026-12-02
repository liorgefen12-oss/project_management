import { z } from "zod";
import { integer, uuid } from "./types.js";
import { messages } from "../messages.js";

const REQUIRED = messages[400].requiredField;
const OUT_OF_RANGE = messages[400].outOfRange;
const POSITIVE_INTEGER_REQUIRED = messages[400].positiveIntegerRequired;

// The position is assigned by the server (appended to the end of the board)
export const createTaskSchema = z
  .object({
    task_name: z.string({ error: REQUIRED }).trim().min(1, REQUIRED).max(50),
    description: z
      .string({ error: REQUIRED })
      .trim()
      .min(1, REQUIRED)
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
