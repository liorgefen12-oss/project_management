import type { Kysely } from "kysely";
import type { Database } from "../../interfaces.js";

export async function markProjectCompleted(
  db: Kysely<Database>,
  projectId: string,
) {
  await db
    .updateTable("public.projects")
    .set({ completed: true })
    .where("project_id", "=", projectId)
    .execute();
}
