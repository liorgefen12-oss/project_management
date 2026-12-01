import { jsonObjectFrom } from "kysely/helpers/postgres";
import type { Kysely } from "kysely";
import type { Database, Project, ProjectGoals } from "../../interfaces.js";

// Projects joined with their (optional) goals row, in the API's { goals, goals_met } shape
export function selectProjects(db: Kysely<Database>) {
  return db
    .selectFrom("public.projects as p")
    .leftJoin("public.project_goals as g", "g.project_id", "p.project_id")
    .select([
      "p.project_id",
      "p.completed",
      "p.name",
      "p.budget",
      "p.value",
      "p.description",
      (eb) =>
        jsonObjectFrom(
          eb
            .selectFrom("public.project_goals as goals")
            .select(["goals.steps", "goals.cost"])
            .whereRef("goals.project_id", "=", "p.project_id"),
        )
          .$castTo<ProjectGoals | null>()
          .as("goals"),
      "g.met as goals_met",
    ])
    .$castTo<Project>();
}
