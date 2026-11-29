import type { Context, Next } from "koa";
import { z } from "zod";
import { ZodValidationError } from "../errorClasses.js";

export const validate =
  (schema: z.ZodObject) => async (ctx: Context, next: Next) => {
    const requestParts = {
      body: ctx.request.body,
      query: ctx.query,
      params: ctx.params,
    };
    const input: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(requestParts)) {
      const isExpected = Object.hasOwn(schema.shape, key);
      //does the schema have that request part body/query/params
      const hasValue =
        value !== undefined &&
        (typeof value !== "object" ||
          value === null ||
          Object.keys(value).length > 0);

      // Include the sections this route validates, plus any unexpected
      // non-empty sections so strict request schemas can reject them.
      if (isExpected || hasValue) input[key] = value;
      //is expected but empty causes "missing" error
      //existing  unexpected value causes strict to reject it
    }

    const result = schema.safeParse(input);

    if (!result.success) {
      throw new ZodValidationError(result.error);
    }

    ctx.state.validated = result.data; // parsed, typed data
    await next();
  };
