import type { Kysely } from "kysely";
import type { Database, Project } from "../../interfaces.js";
import { selectProjects } from "./selectProjects.js";

// Call while holding the project row lock so task creation/execution and goal edits serialize.
// Projects without goals have no project_goals row, so there's nothing to update for them.
/** refreshes the info about whether project's goals were met after its completion */
export async function refreshGoals(
  db: Kysely<Database>,
  projectId: string,
): Promise<Project> {
  await db
    .updateTable("public.project_goals")
    .set(({ eb, ref }) => ({
      met: eb
        .selectFrom("public.tasks as t")
        .select((taskEb) =>
          taskEb
            .case(taskEb.fn.countAll<number>())
            .when(0)
            .then(null)
            .else(
              taskEb
                .case(taskEb.fn<boolean>("bool_and", ["t.executed"]))
                .when(true)
                .then(
                  taskEb
                    .case(
                      taskEb.and([
                        taskEb(ref("public.project_goals.cost"), "is", null),
                        taskEb(ref("public.project_goals.steps"), "is", null),
                      ]),
                    )
                    .when(true)
                    .then(null)
                    .else(
                      taskEb.cast<boolean>(
                        taskEb.and([
                          taskEb.or([
                            taskEb(
                              ref("public.project_goals.cost"),
                              "is",
                              null,
                            ),
                            taskEb(
                              taskEb.fn.sum<number>("t.cost"),
                              "<",
                              ref("public.project_goals.cost"),
                            ),
                          ]),
                          taskEb.or([
                            taskEb(
                              ref("public.project_goals.steps"),
                              "is",
                              null,
                            ),
                            taskEb(
                              taskEb.fn.sum<number>("t.steps"),
                              "<",
                              ref("public.project_goals.steps"),
                            ),
                          ]),
                        ]),
                        "boolean",
                      ),
                    )
                    .end(),
                )
                .else(null)
                .end(),
            )
            .end()
            .as("met"),
        )
        .whereRef("t.project", "=", "public.project_goals.project_id"),
    }))
    .where("project_id", "=", projectId)
    .execute();
  return selectProjects(db)
    .where("p.project_id", "=", projectId)
    .executeTakeFirstOrThrow();
}
