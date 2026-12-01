import "dotenv/config";
/*
//support ${VAR} expansion
import dotenv from "dotenv";
import dotenvExpand from "dotenv-expand";
dotenvExpand.expand(dotenv.config());
*/

import { Pool } from "pg";
import { createApp } from "./01_app.js";

import { createDatabase } from "./database/createDB.js";
import { createJwtService } from "./functions/authentication/jwt.js";
import { environmentSchema } from "./schemas/environmentSchema.js";

import type { JwtService } from "./functions/authentication/jwt.js";
import type { Kysely } from "kysely";
import type { Database } from "./database/createDB.js";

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

declare module "koa" {
  interface DefaultContext {
    database: Kysely<Database>;
    jwt: JwtService;
  }
}

const environment = loadEnvironment();
const pool = new Pool({ connectionString: environment.DATABASE_URL }); //group of db connections

// listen for idle connection error
pool.on("error", (error) => {
  console.error("Unexpected error on an idle PostgreSQL connection:", {
    code: "code" in error ? error.code : undefined,
    message: error.message,
  });
});
const database = createDatabase(pool);
const app = createApp({
  frontendOrigin: environment.FRONTEND_ORIGIN,
});

app.context.database = database;
app.context.jwt = createJwtService(environment.JWT_SECRET);

const server = app.listen(environment.PORT, () => {
  console.log(
    `Backend listening on port ${environment.PORT}, frontend origin is ${environment.FRONTEND_ORIGIN}`,
  );
});

const shutdown = async () => {
  server.close(async () => {
    // stop accepting new requests & wait for active ones
    await pool.end(); // close DB connections cleanly
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown); //on terminate signal from other apps
process.on("SIGINT", shutdown); //on interrution from user
