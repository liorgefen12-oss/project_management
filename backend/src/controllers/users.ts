import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus, setCtxBody } from "../functions/setCtxProperties.js";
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
import { getAuditActionId, logAction } from "../database/queries/index.js";
import { getUserById, getUserByEmail } from "../database/queries/index.js";
import type { loginSchema } from "../schemas/schemas.js";
import { set } from "supertest/lib/cookies.js";
import { messages } from "../messages.js";

import { ACTION_IDS } from "../database/actionIDs.js";

export async function login(ctx: Context) {
  const { body } = ctx.state.validated as { body: z.infer<typeof loginSchema> };
  const user = await ctx.database.transaction().execute(async (trx) => {
    const user = await getUserByEmail(trx, body.email);
    const hashedPass = user ? user.password : " ";
    const plainPassword = body.password;
    if (!user || !(await verifyPassword(plainPassword, hashedPass))) {
      throw new NotAuthenticatedError("invalidCredentials");
    }
    await logAction(trx, user.user_id, ACTION_IDS.USER_LOG_IN);
    return user;
  });

  const token = ctx.jwt.createToken(user.user_id);
  setCookie(ctx, token);

  //leave out the password
  const user_info = {
    user_id: user.user_id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  };
  setCtxBody(ctx, 200, user_info);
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
    throw new NotAuthenticatedError("userNotFound");
  }
  setCtxBody(ctx, 200, user);
}
