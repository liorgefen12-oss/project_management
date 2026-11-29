import { z } from "zod";

export const uuid = z.uuid().transform((id) => id.toLowerCase());

// PostgreSQL `integer` columns are 32-bit
export const MAX_DB_INTEGER = 2_147_483_647;
export const dbInteger = () => z.number().int().max(MAX_DB_INTEGER);
