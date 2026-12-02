import { z } from "zod";
import { messages } from "../messages.js";

const OUTLOOK_EMAIL_REQUIRED = messages[400].outlookEmailRequired;
const PASSWORD_REQUIRED = messages[400].passwordRequired;

export const loginSchema = z
  .object({
    email: z
      .string({ error: OUTLOOK_EMAIL_REQUIRED })
      .trim()
      .email({ error: OUTLOOK_EMAIL_REQUIRED })
      .max(254, OUTLOOK_EMAIL_REQUIRED)
      .regex(/^[^@\s]+@outlook\.com$/i, OUTLOOK_EMAIL_REQUIRED),
    password: z
      .string({ error: PASSWORD_REQUIRED })
      .min(1, PASSWORD_REQUIRED),
  })
  .strict();

export const loginRequestSchema = z.object({ body: loginSchema }).strict();
