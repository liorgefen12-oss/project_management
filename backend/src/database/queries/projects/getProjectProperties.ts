import type { Kysely } from "kysely";
import type { Database } from "../../interfaces.js";

export function getProjectProperties(db: Kysely<Database>, projectId: string) {
  return db
    .selectFrom("public.projects as p")
    .leftJoin("public.tasks as t", "t.project", "p.project_id")
    .select(["p.project_id", "p.budget as remaining_budget"])
    .select((eb) => [
      eb
        .cast<number>(
          eb.fn.coalesce(
            eb.fn.sum("t.cost").filterWhere("t.executed", "=", true),
            eb.val(0),
          ),
          "double precision",
        )
        .as("spent"),
      eb
        .cast<number>(
          eb.fn.coalesce(
            eb.fn.sum("t.steps").filterWhere("t.executed", "=", true),
            eb.val(0),
          ),
          "double precision",
        )
        .as("steps"),
      eb
        .cast<number>(
          eb.fn.count("t.task_id").filterWhere("t.executed", "=", true),
          "double precision",
        )
        .as("executed_count"),
      eb
        .cast<number>(eb.fn.count("t.task_id"), "double precision")
        .as("task_count"),
    ])
    .where("p.project_id", "=", projectId)
    .groupBy(["p.project_id", "p.budget"])
    .executeTakeFirst();
}
