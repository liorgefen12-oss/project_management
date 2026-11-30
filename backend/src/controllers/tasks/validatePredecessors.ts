import type { Context } from "koa";
import type { Kysely } from "kysely";
import type { Database } from "../../database/interfaces.js";
import {
  getTaskAllPredecessors,
  getTaskProject,
} from "../../database/queries/allQueries.js";
import {
  NotFoundError,
  Entity,
  RuleViolation,
  BusinessRulesError,
} from "../../errorClasses.js";

export async function validatePredecessors(
  ctx: Context,
  db: Kysely<Database>,
  projectId: string,
  predecessorIds: readonly string[],
  taskId?: string,
) {
  for (const predecessorId of predecessorIds) {
    if (predecessorId === taskId)
      throw new BusinessRulesError(RuleViolation.SelfPredecessor);
    const predecessorProject = await getTaskProject(db, predecessorId);
    if (!predecessorProject)
      throw new NotFoundError(Entity.Predecessor, predecessorId);
    if (predecessorProject !== projectId) {
      throw new BusinessRulesError(RuleViolation.SameProjectPredecessors);
    }
    if (taskId) {
      const ancestors = await getTaskAllPredecessors(db, predecessorId);
      if (ancestors.some((ancestor) => ancestor.task_id === taskId)) {
        throw new BusinessRulesError(RuleViolation.CyclicPredecessors);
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
      throw new BusinessRulesError(RuleViolation.InvalidPredecessorPosition);
    }
  }
}
