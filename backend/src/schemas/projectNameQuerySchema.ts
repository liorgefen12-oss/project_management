import { z } from "zod";

export const projectNameQuerySchema = z
  .object({
    name: z.string().trim().min(1),
  })
  .strict();
