import { Kysely, PostgresDialect } from "kysely";
import type { Pool } from "pg";
import type { DB } from "../db/types.js";

export type Database = {
  [
    Table in keyof DB as Table extends `${string}.${string}`
      ? //if the table matches the pattern string.string
        Table //leave as is
      : `public.${Table}` //if not, change its name to belong the public schema
  ]: DB[Table]; //the type of the table remains as is (the table's name)
};

export function createDatabase(pool: Pool): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
  });
}
