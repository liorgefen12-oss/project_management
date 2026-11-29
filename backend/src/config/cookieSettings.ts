import type { Context } from "koa";

export const COOKIE_NAME = "token";

export const cookieOptions = {
  httpOnly: true, //browser js cant read the cookie
  secure:
    process.env.COOKIE_SECURE === "true" ||
    (process.env.COOKIE_SECURE !== "false" &&
      process.env.NODE_ENV === "production"), //secure in production unless explicitly disabled for local HTTP
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 1000, // 1 hour in ms, matches the JWT expiry
  path: "/",
  signed: false, // tell koa not to add another cookie signature, specific to koa
  //the jwt already has a signature, another one by koa isnt needed
};

export function deleteCookie(
  ctx: Context,
  cookie_name: string,
  cookie_options: any,
): void {
  ctx.cookies.set(cookie_name, null, {
    ...cookie_options,
    maxAge: 0,
    expires: new Date(0),
  });
}
