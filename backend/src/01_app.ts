import "./config/loadEnv.js";

import Koa from "koa";
import { bodyParser } from "@koa/bodyparser";

import cors from "@koa/cors";
import helmet from "koa-helmet"; //there's no "@koa/helmet" package
import { errorHandler } from "./middlewares/errorHandler.js";

import {
  auditLogsRouter,
  healthRouter,
  projectsRouter,
  tasksRouter,
  usersRouter,
} from "./routers/index.js";

export interface AppOptions {
  frontendOrigin: string;
}

export function createApp(options: AppOptions) {
  const app = new Koa();
  app.proxy = true;

  const isProd = process.env.NODE_ENV === "production";

  app.use(errorHandler);
  app.use(
    helmet({
      hsts: isProd, // only send Strict-Transport-Security in production (HTTPS) mode
    }),
  );
  //CORS policy for reading different origins
  app.use(
    cors({
      origin: options.frontendOrigin,
      credentials: true,
    }),
  );

  app.use(
    bodyParser({
      jsonLimit: "10kb", // max size of JSON bodies
      enableTypes: ["json"],
    }),
  );
  app.use(healthRouter.routes());
  app.use(usersRouter.routes());
  app.use(projectsRouter.routes());
  app.use(tasksRouter.routes());
  app.use(auditLogsRouter.routes());

  return app;
}
