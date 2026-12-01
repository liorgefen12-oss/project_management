import { z } from "zod";
import { integer, uuid } from "./types.js";

// The position is assigned by the server (appended to the end of the board)
export const createTaskSchema = z
  .object({
    task_name: z.string().trim().min(1).max(50),
    description: z.string().min(1).max(250),
    cost: integer().nonnegative(),
    value: integer().nonnegative(),
    steps: integer().positive(),
    predecessor_ids: z.array(uuid).optional(),
    project: uuid,
  })
  .strict();
