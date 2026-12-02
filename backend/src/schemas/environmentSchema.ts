import { z } from "zod";
import { messages } from "../messages.js";

const REQUIRED = messages[400].requiredField;
const OUT_OF_RANGE = messages[400].outOfRange;
const INVALID_URL = messages[400].invalidUrl;
const JWT_SECRET_TOO_SHORT = messages[400].jwtSecretTooShort;
const JWT_SECRET_TOO_LONG = messages[400].jwtSecretTooLong;

export const environmentSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z
      .coerce
      .number({ error: OUT_OF_RANGE })
      .int(OUT_OF_RANGE)
      .min(1, OUT_OF_RANGE)
      .max(65535, OUT_OF_RANGE)
      .default(3000),
    DATABASE_URL: z
      .string({ error: REQUIRED })
      .trim()
      .min(1, REQUIRED)
      .pipe(z.url({ error: INVALID_URL })),
    JWT_SECRET: z
      .string({ error: JWT_SECRET_TOO_SHORT })
      .min(32, JWT_SECRET_TOO_SHORT)
      .max(80, JWT_SECRET_TOO_LONG),
    FRONTEND_ORIGIN: z
      .string({ error: INVALID_URL })
      .trim()
      .pipe(z.url({ error: INVALID_URL }))
      .default("http://localhost:5173"),
    COOKIE_SECURE: z
      .union([
        z.boolean(),
        z.enum(["true", "false"]).transform((value) => value === "true"),
      ])
      .optional(),
  })
  .strict();
