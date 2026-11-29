import { sql, type Kysely } from "kysely";
import type { Database, ProjectGoals } from "../../interfaces.js";

// Projects joined with their (optional) goals row, in the API's { goals, goals_met } shape
export function selectProjects(db: Kysely<Database>) {
  return db
    .selectFrom("public.projects as p")
    .leftJoin("public.project_goals as g", "g.project_id", "p.project_id")
    .select([
      "p.project_id",
      "p.name",
      "p.budget",
      "p.value",
      "p.description",
      sql<ProjectGoals | null>`case when g.project_id is null then null
        else json_build_object('steps', g.steps, 'cost', g.cost) end`.as("goals"),
      "g.met as goals_met",
    ]);
}
