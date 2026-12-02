import type { Kysely } from "kysely";
import type { Database } from "../../interfaces.js";
import { selectProjects } from "./selectProjects.js";

export function getProjectById(db: Kysely<Database>, projectId: string) {
  return selectProjects(db)
    .where("p.project_id", "=", projectId)
    .executeTakeFirst();
}

export function getProjectNameById(db: Kysely<Database>, projectId: string) {
  return db
    .selectFrom("public.projects")
    .select("name")
    .where("project_id", "=", projectId)
    .executeTakeFirst();
}
