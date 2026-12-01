import type { Kysely } from "kysely";
import type { Database } from "../../interfaces.js";

export function getTaskDescriptionByTaskId(
  db: Kysely<Database>,
  taskId: string,
) {
  return db
    .selectFrom("public.tasks")
    .select(["task_id", "description"])
    .where("task_id", "=", taskId)
    .executeTakeFirst();
}
