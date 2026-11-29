import Koa from "koa";

import cors from "@koa/cors";
import helmet from "koa-helmet"; //there's no "@koa/helmet" package
import { bodyParser } from "@koa/bodyparser";

import type { JwtService } from "./functions/authentication/jwt.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import type { Kysely } from "kysely";
import type { Database } from "./database/db.js";
import {
  auditLogsRouter,
  healthRouter,
  projectsRouter,
  tasksRouter,
  usersRouter,
} from "./routers/routers.js";

declare module "koa" {
  interface DefaultContext {
    database: Kysely<Database>;
    jwt: JwtService;
  }
}

export interface AppOptions {
  frontendOrigin: string;
}

export function createApp(options: AppOptions) {
  const app = new Koa();

  app.use(errorHandler);
  app.use(helmet());
  //CORS policy for reading different origins
  app.use(
    cors({
      origin: options.frontendOrigin,
      credentials: true,
    }),
  );
  app.use(bodyParser());
  app.use(healthRouter.routes());
  app.use(healthRouter.allowedMethods()); //no delete, update...

  app.use(usersRouter.routes()).use(usersRouter.allowedMethods());
  app.use(projectsRouter.routes()).use(projectsRouter.allowedMethods());
  app.use(tasksRouter.routes()).use(tasksRouter.allowedMethods());
  app.use(auditLogsRouter.routes()).use(auditLogsRouter.allowedMethods());

  return app;
}
