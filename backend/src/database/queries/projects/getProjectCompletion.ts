import type { Kysely } from "kysely";
import type { Database } from "../../interfaces.js";
import { areAllProjectTasksExecuted } from "./areAllProjectTasksExecuted.js";

export async function getProjectCompletion(
  db: Kysely<Database>,
  projectId: string,
) {
  const project = await db
    .selectFrom("public.projects")
    .select("completed")
    .where("project_id", "=", projectId)
    .executeTakeFirst();

  if (!project) return undefined;

  return {
    project_id: projectId,
    completed: project.completed,
    can_complete: await areAllProjectTasksExecuted(db, projectId),
  };
}
