import { z } from "zod";

export const projectTasksQuerySchema = z
  .object({
    executed: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  })
  .strict();
