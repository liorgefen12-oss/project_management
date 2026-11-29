import { z } from "zod";
import { createTaskSchema } from "./createTaskSchema.js";

export const createTaskRequestSchema = z
  .object({ body: createTaskSchema })
  .strict();
