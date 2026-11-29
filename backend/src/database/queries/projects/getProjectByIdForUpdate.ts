import { sql, type Kysely } from "kysely";
import type { Database } from "../../interfaces.js";
import { selectProjects } from "./selectProjects.js";

// Locks only the projects row (FOR UPDATE can't apply to the nullable side of the goals join)
export function getProjectByIdForUpdate(db: Kysely<Database>, projectId: string) {
  return selectProjects(db)
    .where("p.project_id", "=", projectId)
    .modifyEnd(sql`for update of p`)
    .executeTakeFirst();
}
