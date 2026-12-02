import { z } from "zod";
import { integer } from "./types.js";
import { idParamSchema } from "./idParamSchema.js";
import { messages } from "../messages.js";

const POSITIVE_INTEGER_REQUIRED = messages[400].positiveIntegerRequired;

export const moveTaskSchema = z
  .object({
    position: integer().positive(POSITIVE_INTEGER_REQUIRED),
  })
  .strict();

export const moveTaskRequestSchema = z
  .object({
    params: idParamSchema,
    body: moveTaskSchema,
  })
  .strict();
