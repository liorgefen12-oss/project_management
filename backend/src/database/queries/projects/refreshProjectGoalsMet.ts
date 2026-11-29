import { sql, type Kysely } from "kysely";
import type { Database, Project } from "../../interfaces.js";
import { selectProjects } from "./selectProjects.js";

// Call while holding the project row lock so task creation/execution and goal edits serialize.
// Projects without goals have no project_goals row, so there's nothing to update for them.
export async function refreshProjectGoalsMet(
  db: Kysely<Database>,
  projectId: string,
): Promise<Project> {
  await db
    .updateTable("public.project_goals")
    .set({
      met: sql<boolean | null>`(
        select case
          when count(*) = 0 or not bool_and(t.executed) then null
          else sum(t.cost) < public.project_goals.cost
            and sum(t.steps) < public.project_goals.steps
        end
        from public.tasks t
        where t.project = public.project_goals.project_id
      )`,
    })
    .where("project_id", "=", projectId)
    .execute();
  return selectProjects(db)
    .where("p.project_id", "=", projectId)
    .executeTakeFirstOrThrow();
}
