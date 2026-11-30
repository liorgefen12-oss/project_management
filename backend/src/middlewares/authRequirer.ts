import type { Middleware } from "koa";
import { AUTH_COOKIE } from "../config/cookieSettings.js";
import { NotAuthenticatedError } from "../errorClasses.js";
export const requireAuthentication: Middleware = async (ctx, next) => {
  //the cookies are sent automatically with the browser request header
  const token = ctx.cookies.get(AUTH_COOKIE, { signed: false });
  //signed : false means not to check for a koa cookie signature
  if (!token) throw new NotAuthenticatedError();

  try {
    ctx.state.userId = ctx.jwt.verifyToken(token);
    //check the token and save the user id if verified
  } catch {
    throw new NotAuthenticatedError("invalid token");
  }
  await next();
};
