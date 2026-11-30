import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../functions/setHttpStatus.js";
import { verifyPassword } from "../functions/businessRules/passwordRules.js";
import {
  AUTH_COOKIE,
  setCookie,
  COOKIE_OPTIONS,
  deleteCookie,
} from "../config/cookieSettings.js";
import {
  DetailedError,
  ConflictError,
  BadRequestError,
  BusinessRulesError,
  NotAuthenticatedError,
} from "../errorClasses.js";
import { getAuditActionId, logAction } from "../database/queries/allQueries.js";
import { getUserById, getUserByEmail } from "../database/queries/allQueries.js";
import type { loginSchema } from "../schemas/schemas.js";
import { set } from "supertest/lib/cookies.js";

export async function login(ctx: Context) {
  const { body } = ctx.state.validated as { body: z.infer<typeof loginSchema> };
  const user = await getUserByEmail(ctx.database, body.email);

  if (!user || !(await verifyPassword(body.password, user.password))) {
    throw new NotAuthenticatedError();
  }
  const token = ctx.jwt.createToken(user.user_id);
  setCookie(ctx, token);

  ctx.body = {
    user_id: user.user_id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  };
  setHttpStatus(ctx, 200);
  //leave out the password

  const actionId = await getAuditActionId(ctx.database, "user log in");
  await logAction(ctx.database, user.user_id, actionId);
}

export async function logout(ctx: Context) {
  deleteCookie(ctx, AUTH_COOKIE);
  setHttpStatus(ctx, 204); //action performed successfully, no body
  const actionId = await getAuditActionId(ctx.database, "user log out");
  await logAction(ctx.database, ctx.state.userId, actionId);
}

export async function getCurrentUser(ctx: Context) {
  const user = await getUserById(ctx.database, ctx.state.userId);

  if (!user) {
    //user no longer exists in the db
    deleteCookie(ctx, AUTH_COOKIE);
    throw new NotAuthenticatedError();
  }
  ctx.body = user;
  setHttpStatus(ctx, 200);
}
