import type { Context } from "koa";
import type { Kysely } from "kysely";
import type { Database } from "../../database/interfaces.js";
import { getTaskAllPredecessors, getTaskProject } from "../../database/queries/tasks.js";
import { NotFoundError } from "../../errorClasses.js";
import { messages } from "../../messages.js";

export async function validatePredecessors(
  ctx: Context,
  db: Kysely<Database>,
  projectId: string,
  predecessorIds: readonly string[],
  taskId?: string,
) {
  if (new Set(predecessorIds).size !== predecessorIds.length) {
    ctx.throw(400, messages[400].duplicatePredecessors);
  }

  for (const predecessorId of predecessorIds) {
    if (predecessorId === taskId) ctx.throw(400, messages[400].selfPredecessor);
    const predecessorProject = await getTaskProject(db, predecessorId);
    if (!predecessorProject) throw new NotFoundError("Predecessor task", predecessorId);
    if (predecessorProject !== projectId) {
      ctx.throw(400, messages[400].sameProjectPredecessors);
    }
    if (taskId) {
      const ancestors = await getTaskAllPredecessors(db, predecessorId);
      if (ancestors.some((ancestor) => ancestor.task_id === taskId)) {
        ctx.throw(400, messages[400].cyclicPredecessors);
      }
    }
  }
}

export function validatePredecessorOrder(
  ctx: Context,
  board: { task_id: string; position: number }[],
  taskPosition: number,
  predecessorIds: readonly string[],
) {
  for (const predecessorId of predecessorIds) {
    const predecessor = board.find((task) => task.task_id === predecessorId);
    if (!predecessor || predecessor.position >= taskPosition) {
      ctx.throw(400, messages[400].predecessorOrderViolation);
    }
  }
}
