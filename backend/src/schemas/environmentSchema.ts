import { z } from "zod";

export const environmentSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.url(),
    JWT_SECRET: z.string().min(32).max(80),
    FRONTEND_ORIGIN: z.url().default("http://localhost:5173"),
    COOKIE_SECURE: z.boolean().optional(),
  })
  .strict();
