import { z } from "zod";
import { projectNameQuerySchema } from "./projectNameQuerySchema.js";

export const projectNameRequestSchema = z
  .object({
    query: projectNameQuerySchema,
  })
  .strict();
