import { z } from "zod";
import { messages } from "../messages.js";
import { dbInteger, uuid } from "./schemaHelpers.js";

// The position is assigned by the server (appended to the end of the board)
export const createTaskSchema = z
  .object({
    task_name: z.string().trim().min(1).max(50),
    description: z.string().max(250),
    cost: dbInteger().nonnegative(),
    value: dbInteger().nonnegative(),
    steps: dbInteger().positive(),
    predecessor_ids: z
      .array(uuid)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        messages[400].duplicatePredecessors,
      )
      .optional(),
    project: uuid,
  })
  .strict();
