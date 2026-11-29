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
        value !== undefined && //a value was sent, and
        (typeof value !== "object" || //primitive / not null
          value === null ||
          Object.keys(value).length > 0);

      if (isExpected || hasValue) input[key] = value;
      // Include expected parts even when empty
      // so the schema can report them expected but missing.

      // Include unexpected parts only when they contain a value (or are null),
      // so strict schemas can reject them.
    }

    const result = schema.safeParse(input);

    if (!result.success) {
      throw new ZodValidationError(result.error);
    }

    ctx.state.validated = result.data; // parsed, typed data
    await next();
  };
