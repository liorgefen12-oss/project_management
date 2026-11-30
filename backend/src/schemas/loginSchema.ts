import { z } from "zod";
import { BadRequest } from "../errorClasses.js";

export const loginSchema = z
  .object({
    email: z
      .email()
      .regex(/^[^@\s]+@outlook\.com$/i, BadRequest.OutlookEmailRequired),
    password: z.string().min(1, BadRequest.PasswordRequired),
  })
  .strict();
