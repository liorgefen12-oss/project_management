import type { Kysely } from "kysely";
import type { Database } from "../interfaces.js";

type Db = Kysely<Database>;

// Includes the password hash: only use for credential checks
export function getUserByEmail(db: Db, email: string) {
  return db
    .selectFrom("public.users")
    .selectAll() //including the password
    .where("email", "=", email)
    .executeTakeFirst();
}

export function getUserById(db: Db, userId: string) {
  return db
    .selectFrom("public.users")
    .select(["user_id", "first_name", "last_name", "email"]) // without the password
    .where("user_id", "=", userId)
    .executeTakeFirst();
}
