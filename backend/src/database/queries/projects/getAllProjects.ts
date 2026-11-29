import type { Kysely } from "kysely";
import type { Database } from "../../types.js";
import { selectProjects } from "./selectProjects.js";

export function getAllProjects(db: Kysely<Database>) {
  return selectProjects(db).orderBy("p.name").execute();
}
