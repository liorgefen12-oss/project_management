import type { Context } from "koa";

export const AUTH_COOKIE = "auth_token";

const isProd = process.env.NODE_ENV === "production";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure:
    process.env.COOKIE_SECURE === "true" || //is expicitely true
    (process.env.COOKIE_SECURE !== "false" && isProd), //is prod and not explicitly false
  sameSite: "lax" as const, //allow cookies to be sent on top-level navigation requests that are safe (clicking a link, GET), but not on cross-site POSTs, images, or fetches
  maxAge: 60 * 60 * 1000, // 1 hour in ms, matches the JWT expiry
  path: "/",
  signed: false, // tell koa not to add another cookie signature, specific to koa
  //the jwt already has a signature, another one by koa isnt needed
};

export function setCookie(ctx: Context, token: string): void {
  ctx.cookies.set(AUTH_COOKIE, token, {
    ...COOKIE_OPTIONS,
    maxAge: 1000 * 60 * 60 * 2, // 2 hours
  });
}

export function deleteCookie(ctx: Context, name: string = AUTH_COOKIE): void {
  ctx.cookies.set(name, null, COOKIE_OPTIONS);
}
