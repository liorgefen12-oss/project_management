import { z } from "zod";
import { messages } from "../messages.js";
const REQUIRED = messages[400].requiredField;
const OUT_OF_RANGE = messages[400].outOfRange;
const INVALID_UUID = messages[400].invalidUuid;

export const uuid = z
  .uuid({ error: INVALID_UUID })
  .transform((id) => id.toLowerCase());

// PostgreSQL `integer` columns are 32-bit
export const MAX_DB_INTEGER = 2_147_483_647; //postgres int4 range
export const MIN_DB_INTEGER = -2_147_483_648;
export const integer = () =>
  z
    .number({ error: REQUIRED })
    .int()
    .min(MIN_DB_INTEGER, OUT_OF_RANGE)
    .max(MAX_DB_INTEGER, OUT_OF_RANGE);
