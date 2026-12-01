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
import { ACTION_IDS } from "../database/actionIDs.js";

export async function login(ctx: Context) {
  const { body } = ctx.state.validated as { body: z.infer<typeof loginSchema> };
  const user = await ctx.database.transaction().execute(async (trx) => {
    const user = await getUserByEmail(trx, body.email);

    if (!user || !(await verifyPassword(body.password, user.password))) {
      throw new NotAuthenticatedError();
    }
    await logAction(trx, user.user_id, ACTION_IDS.USER_LOG_IN);
    return user;
  });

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
}

export async function logout(ctx: Context) {
  await logAction(ctx.database, ctx.state.userId, ACTION_IDS.USER_LOG_OUT);
  deleteCookie(ctx, AUTH_COOKIE);
  setHttpStatus(ctx, 204);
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
