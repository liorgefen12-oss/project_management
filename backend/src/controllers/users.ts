import type { Context } from "koa";
import type { z } from "zod";
import { verifyPassword } from "../functions/businessRules/passwordRules.js";
import {
  COOKIE_NAME,
  cookieOptions,
  deleteCookie,
} from "../config/cookieSettings.js";
import { messages } from "../messages.js";
import { logAction } from "../database/queries/audit_logs.js";
import { getUserById, getUserByEmail } from "../database/queries/users.js";
import type { loginSchema } from "../zod/schemas.js";

export async function login(ctx: Context) {
  const { body } = ctx.state.validated as { body: z.infer<typeof loginSchema> };
  const user = await getUserByEmail(ctx.database, body.email);

  if (!user || !(await verifyPassword(body.password, user.password))) {
    return ctx.throw(401, messages[401].invalidCredentials);
  }
  const token = ctx.jwt.createToken(user.user_id);
  ctx.cookies.set(COOKIE_NAME, token, cookieOptions); //attach the created token to the response as a Set-Cookie header

  ctx.body = {
    user_id: user.user_id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  };
  //leave out the password

  await logAction(ctx.database, user.user_id, "user log in"); //finally, log the action in the db
}

export async function logout(ctx: Context) {
  deleteCookie(ctx, COOKIE_NAME, cookieOptions);
  ctx.status = 204; //action performed successfully, no body
  await logAction(ctx.database, ctx.state.userId, "user log out");
}

export async function getCurrentUser(ctx: Context) {
  const user = await getUserById(ctx.database, ctx.state.userId);

  if (!user) {
    //user no longer exists in the db
    deleteCookie(ctx, COOKIE_NAME, cookieOptions);
    return ctx.throw(401, messages[401].notAuthenticated);
  }
  ctx.body = user;
}
