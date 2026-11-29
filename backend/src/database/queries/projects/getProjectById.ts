import type { Kysely } from "kysely";
import type { Database } from "../../types.js";
import { selectProjects } from "./selectProjects.js";

export function getProjectById(db: Kysely<Database>, projectId: string) {
  return selectProjects(db)
    .where("p.project_id", "=", projectId)
    .executeTakeFirst();
}
