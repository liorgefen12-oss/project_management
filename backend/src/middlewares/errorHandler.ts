import type { Context, Next } from "koa";
import { z } from "zod";
import {
  DetailedError,
  MalformedInputError,
  OutOfRangeError,
  ZodValidationError,
} from "../errorClasses.js";
import { messages } from "../messages.js";

export async function errorHandler(ctx: Context, next: Next) {
  try {
    await next();
  } catch (err: unknown) {
    if (
      err instanceof SyntaxError &&
      "status" in err &&
      typeof err.status === "number" &&
      err.status === 400
    ) {
      err = new MalformedInputError();
    }

    if (err instanceof ZodValidationError || err instanceof z.ZodError) {
      const issues = err.issues;
      ctx.status = 400;
      ctx.body = {
        message: messages[400].requestFailed,
        errors: issues,
        errorMessages: messages[400].validationErrors(issues),
      };
      return;
    }

    // PostgreSQL numeric_value_out_of_range, e.g. a project's value overflowing a 32-bit integer
    if (
      err && //err exists
      typeof err === "object" && //not a primitive type
      "code" in err && //there's a code
      err.code === "22003"
    ) {
      err = new OutOfRangeError();
    }

    let status = 500;
    let clientMessage: string = messages[500].internalServerError;
    let expose = false;

    if (err instanceof DetailedError) {
      status = err.status;
      expose = err.expose;
      clientMessage = err.message;
    } else if (
      err &&
      typeof err === "object" &&
      "status" in err &&
      typeof err.status === "number"
    ) {
      // Keep Koa errors working while call sites are migrated to our classes.
      status = err.status;
      expose = "expose" in err && err.expose === true;
      if (expose && "message" in err && typeof err.message === "string")
        clientMessage = err.message;
    }

    ctx.status = status;
    ctx.body = {
      message: expose ? clientMessage : messages[500].internalServerError,
    };
    if (status >= 500) console.error(err);
  }
}
