import { Context } from "koa";

export function setHttpStatus(ctx: Context, status: number) {
  ctx.status = status;
}
