import type { Kysely } from "kysely";
import type { Database, NewProject, Project } from "../../types.js";
import { selectProjects } from "./selectProjects.js";

export async function insertProject(
  db: Kysely<Database>,
  { goals, ...project }: NewProject,
): Promise<Project> {
  if (!db.isTransaction) {
    return db.transaction().execute((trx) => insertProject(trx, { goals, ...project }));
  }
  const { project_id } = await db
    .insertInto("public.projects")
    .values(project)
    .returning("project_id")
    .executeTakeFirstOrThrow();
  if (goals) {
    await db
      .insertInto("public.project_goals")
      .values({ project_id, ...goals })
      .execute();
  }
  return selectProjects(db)
    .where("p.project_id", "=", project_id)
    .executeTakeFirstOrThrow();
}
