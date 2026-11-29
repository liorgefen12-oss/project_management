import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(32),
  FRONTEND_ORIGIN: z.url().default("http://localhost:5173"),
  COOKIE_SECURE: z.enum(["true", "false"]).optional(),
}).strict();

export function loadEnvironment(environment: NodeJS.ProcessEnv = process.env) {
  return environmentSchema.parse({
    NODE_ENV: environment.NODE_ENV,
    PORT: environment.PORT,
    DATABASE_URL: environment.DATABASE_URL,
    JWT_SECRET: environment.JWT_SECRET,
    FRONTEND_ORIGIN: environment.FRONTEND_ORIGIN,
    COOKIE_SECURE: environment.COOKIE_SECURE,
  });
}
