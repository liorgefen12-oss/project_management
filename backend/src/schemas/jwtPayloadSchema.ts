import { z } from "zod";
import { uuid } from "./types.js";
import { messages } from "../messages.js";

const REQUIRED = messages[400].requiredField;
const OUT_OF_RANGE = messages[400].outOfRange;

export const jwtPayloadSchema = z
  .object({
    sub: uuid,
    iat: z
      .number({ error: REQUIRED })
      .int(OUT_OF_RANGE)
      .nonnegative(OUT_OF_RANGE)
      .max(Number.MAX_SAFE_INTEGER, OUT_OF_RANGE),
    exp: z
      .number({ error: REQUIRED })
      .int(OUT_OF_RANGE)
      .nonnegative(OUT_OF_RANGE)
      .max(Number.MAX_SAFE_INTEGER, OUT_OF_RANGE),
    iss: z.literal("task-board"),
  })
  .strict()
  .refine((p) => p.exp > p.iat, {
    message: "exp must be after iat",
    path: ["exp"],
  });
