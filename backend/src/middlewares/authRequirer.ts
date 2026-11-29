import type { Middleware } from "koa";
import { COOKIE_NAME } from "../config/cookieSettings.js";
export const requireAuthentication: Middleware = async (ctx, next) => {
  //the cookies are sent automatically with the browser request header
  const token = ctx.cookies.get(COOKIE_NAME, { signed: false });
  //signed : false means not to check for a koa cookie signature
  if (!token) return ctx.throw(401, "Not authenticated");

  try {
    ctx.state.userId = ctx.jwt.verifyToken(token);
    //check the token and save the user id if verified
  } catch {
    ctx.throw(401, "Invalid or expired token");
  }
  await next();
};
