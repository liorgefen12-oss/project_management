import type { Kysely } from "kysely";
import type { Database } from "../../types.js";
import { selectProjects } from "./selectProjects.js";

export function getProjectByName(db: Kysely<Database>, projectName: string) {
  return selectProjects(db)
    .where("p.name", "=", projectName)
    .executeTakeFirst();
}
