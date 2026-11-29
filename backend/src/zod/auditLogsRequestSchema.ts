import { z } from "zod";
import { auditLogsQuerySchema } from "./auditLogsQuerySchema.js";

export const auditLogsRequestSchema = z
  .object({
    query: auditLogsQuerySchema,
  })
  .strict();
