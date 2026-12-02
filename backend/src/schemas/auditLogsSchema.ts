import { z } from "zod";

export const auditLogsQuerySchema = z
  .object({
    type: z.enum(["user-logins", "project-sign-ins-and-outs"]).optional(),
  })
  .strict();
export const auditLogsRequestSchema = z
  .object({
    query: auditLogsQuerySchema,
  })
  .strict();
