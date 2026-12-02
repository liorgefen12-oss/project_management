import { z } from "zod";
import { messages } from "../messages.js";

const REQUIRED = messages[400].requiredField;

export const projectNameQuerySchema = z
  .object({
    name: z
      .string({ error: REQUIRED })
      .trim()
      .min(1, REQUIRED)
      .max(50),
  })
  .strict();

export const projectNameRequestSchema = z
  .object({
    query: projectNameQuerySchema,
  })
  .strict();
