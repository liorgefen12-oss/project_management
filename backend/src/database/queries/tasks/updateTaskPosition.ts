import type { Kysely, Transaction } from "kysely";
import type { Database } from "../../interfaces.js";
import { BadRequestError } from "../../../errorClasses.js";

/**
 * Must run inside the caller's transaction: the (project, position) unique
 * constraint is deferred, so intermediate shifts are only valid until commit.
 */
export async function updateTaskPosition(
  trx: Transaction<Database> | Kysely<Database>,
  taskId: string,
  newPosition: number,
): Promise<void> {
  if (!Number.isInteger(newPosition)) {
    throw new BadRequestError("invalidTaskPosition");
  }
  const task = await trx
    .selectFrom("public.tasks")
    .select(["project", "position"])
    .where("task_id", "=", taskId)
    .forUpdate()
    .executeTakeFirstOrThrow();

  if (task.position === newPosition) return;

  if (newPosition > task.position) {
    // moving down: shift the tasks in between up by one
    await trx
      .updateTable("public.tasks")
      .set((eb) => ({ position: eb("position", "-", 1) }))
      .where("project", "=", task.project)
      .where("position", ">", task.position)
      .where("position", "<=", newPosition)
      .execute();
  } //else,  moving up: shift the tasks in between down by one
  else {
    await trx
      .updateTable("public.tasks")
      .set((eb) => ({ position: eb("position", "+", 1) }))
      .where("project", "=", task.project)
      .where("position", ">=", newPosition)
      .where("position", "<", task.position)
      .execute();
  }

  await trx
    .updateTable("public.tasks")
    .set({ position: newPosition })
    .where("task_id", "=", taskId)
    .execute();
}
