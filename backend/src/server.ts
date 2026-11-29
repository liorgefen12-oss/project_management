import "dotenv/config";
import { Pool } from "pg";
import { createApp } from "./app.js";
import { loadEnvironment } from "./config.js";
import { createDatabase } from "./database/db.js";
import { createJwtService } from "./functions/authentication/jwt.js";

const environment = loadEnvironment();
const pool = new Pool({ connectionString: environment.DATABASE_URL });
// Without a listener, an idle client error (e.g. the database restarting) crashes the process
pool.on("error", (error) =>
  console.error("Idle PostgreSQL client error", error),
);
const database = createDatabase(pool);
const app = createApp({
  //koa app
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
