import type { Kysely } from "kysely";
import type { Database, Task } from "../../database/types.js";
//import type { Database, Task } from "../database/types.js";
import {
  areTaskPredecessorsExecuted as queryPredecessorExecution,
  getTaskAllPredecessors,
  getTaskById,
  getTaskProjectBudget,
} from "../../database/queries/tasks.js";
import { messages } from "../../messages.js";

export interface ExecutionCheck {
  executable: boolean;
  reason: string;
}

export async function isTaskWithinProjectBudget(
  db: Kysely<Database>,
  task: Task,
): Promise<ExecutionCheck> {
  const project = await getTaskProjectBudget(db, task.task_id);
  if (!project) {
    throw Object.assign(new Error(messages[404].projectNotFound), {
      status: 404,
      expose: true,
    });
  }
  if (task.cost > project.budget) {
    return { executable: false, reason: messages[409].insufficientBudget };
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
  return {
    executable: false,
    reason: unfinishedTask
      ? messages[409].completePredecessorFirst(unfinishedTask.task_name)
      : messages[409].invalidPredecessors,
  };
}

export async function canExecuteTask(
  db: Kysely<Database>,
  task: Task,
): Promise<ExecutionCheck> {
  if (task.executed) {
    return { executable: false, reason: messages[409].taskAlreadyExecuted };
  }
  const predecessors = await areTaskPredecessorsExecuted(db, task.task_id);
  if (!predecessors.executable) return predecessors;
  return isTaskWithinProjectBudget(db, task);
}
