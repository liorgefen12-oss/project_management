import "dotenv/config";
import { Pool } from "pg";
import { createApp } from "./app.js";
import { loadEnvironment } from "./config.js";
import { createDatabase } from "./database/db.js";
import { createJwtService } from "./functions/authentication/jwt.js";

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
