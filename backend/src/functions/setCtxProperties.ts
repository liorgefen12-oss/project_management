import { Context } from "koa";

export function setHttpStatus(ctx: Context, status: number) {
  ctx.status = status;
}

export function setCtxBody(ctx: Context, status: number, body: unknown) {
  ctx.status = status;
  ctx.body = body;
}
