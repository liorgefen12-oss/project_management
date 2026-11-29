import type { Kysely } from "kysely";
import type { Database, Project, ProjectUpdate } from "../../interfaces.js";
import { refreshProjectGoalsMet } from "./refreshProjectGoalsMet.js";

export async function updateProject(
  db: Kysely<Database>,
  projectId: string,
  changes: Pick<ProjectUpdate, "name" | "description" | "budget" | "goals">,
): Promise<Project> {
  if (!db.isTransaction) {
    return db.transaction().execute((trx) => updateProject(trx, projectId, changes));
  }
  const { goals, ...projectChanges } = changes;
  if (Object.values(projectChanges).some((value) => value !== undefined)) {
    await db
      .updateTable("public.projects")
      .set(projectChanges)
      .where("project_id", "=", projectId)
      .execute();
  }
  if (goals === null) {
    await db
      .deleteFrom("public.project_goals")
      .where("project_id", "=", projectId)
      .execute();
  } else if (goals !== undefined) {
    await db
      .insertInto("public.project_goals")
      .values({ project_id: projectId, ...goals })
      .onConflict((oc) =>
        oc.column("project_id").doUpdateSet({ cost: goals.cost, steps: goals.steps }),
      )
      .execute();
  }
  return refreshProjectGoalsMet(db, projectId);
}
