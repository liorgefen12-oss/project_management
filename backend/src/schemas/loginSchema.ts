import { z } from "zod";
import { messages } from "../messages.js";

export const loginSchema = z
  .object({
    email: z
      .email()
      .regex(/^[^@\s]+@outlook\.com$/i, messages[400].outlookEmailRequired),
    password: z.string().min(1, messages[400].passwordRequired),
  })
  .strict();

export const loginRequestSchema = z.object({ body: loginSchema }).strict();
