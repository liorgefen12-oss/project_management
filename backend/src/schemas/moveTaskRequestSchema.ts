import { z } from "zod";
import { idParamSchema } from "./idParamSchema.js";
import { moveTaskSchema } from "./moveTaskSchema.js";

export const moveTaskRequestSchema = z
  .object({
    params: idParamSchema,
    body: moveTaskSchema,
  })
  .strict();
