import type { Kysely } from "kysely";
import {
  NotFoundError,
  Entity,
  ruleViolationMessage,
} from "../../errorClasses.js";
import type { ConflictKey } from "../../messages.js";
import type { Database, Task } from "../../database/interfaces.js";
//import type { Database, Task } from "../database/interfaces.js";
import {
  areTaskPredecessorsExecuted as queryPredecessorExecution,
  getTaskAllPredecessors,
  getTaskById,
  getTaskProjectBudget,
} from "../../database/queries/tasks/index.js";

export interface ExecutionCheck {
  executable: boolean;
  reason: string;
  violation?: ConflictKey;
  taskName?: string;
}

export async function isTaskWithinProjectBudget(
  db: Kysely<Database>,
  task: Task,
): Promise<ExecutionCheck> {
  const project = await getTaskProjectBudget(db, task.task_id);
  if (!project) {
    throw new NotFoundError(Entity.Project);
  }
  if (task.cost > project.budget) {
    return {
      executable: false,
      reason: ruleViolationMessage("insufficientBudget"),
      violation: "insufficientBudget",
    };
  }
  return { executable: true, reason: "" };
}

async function areTaskPredecessorsExecuted(
  db: Kysely<Database>,
  taskId: string,
): Promise<ExecutionCheck> {
  const predecessors = await getTaskAllPredecessors(db, taskId, {
    includeInvalid: true,
  });
  if (await queryPredecessorExecution(db, taskId, predecessors)) {
    return { executable: true, reason: "" };
  }
  const unfinished = predecessors.find(
    (predecessor) => predecessor.task_id !== taskId && !predecessor.executed,
  );
  const unfinishedTask = unfinished
    ? await getTaskById(db, unfinished.task_id)
    : undefined;
  const violation = unfinishedTask
    ? "completePredecessorFirst"
    : "invalidPredecessors";
  return {
    executable: false,
    reason: ruleViolationMessage(violation, unfinishedTask?.task_name),
    violation,
    ...(unfinishedTask ? { taskName: unfinishedTask.task_name } : {}),
  };
}

export async function canExecuteTask(
  db: Kysely<Database>,
  task: Task,
): Promise<ExecutionCheck> {
  if (task.executed) {
    return {
      executable: false,
      reason: ruleViolationMessage("taskAlreadyExecuted"),
      violation: "taskAlreadyExecuted",
    };
  }
  const predecessors = await areTaskPredecessorsExecuted(db, task.task_id);
  if (!predecessors.executable) return predecessors;
  return isTaskWithinProjectBudget(db, task);
}
