import type { Context } from "koa";
import type { z } from "zod";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import { spendBudgetOnTask } from "../../database/queries/projects.js";
import { ConflictError, NotFoundError } from "../../errorClasses.js";
import {
  getTaskById,
  getTaskByIdForUpdate,
  lockProjectTaskChanges,
  markExecuted,
} from "../../database/queries/tasks.js";
import { canExecuteTask } from "../../functions/businessRules/taskExecutionRules.js";
import { messages } from "../../messages.js";
import type { idParamSchema } from "../../zod/schemas.js";
import { logProjectCompletion } from "../projects/logProjectCompletion.js";

export async function executeTask(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  const userId = ctx.state.userId;

  const result = await ctx.database.transaction().execute(async (trx) => {
    const initialTask = await getTaskById(trx, params.id);
    if (!initialTask) throw new NotFoundError("Task", params.id);
    await lockProjectTaskChanges(trx, initialTask.project);
    const task = await getTaskByIdForUpdate(trx, params.id);

    if (!task) throw new NotFoundError("Task", params.id);
    const check = await canExecuteTask(trx, task);
    if (!check.executable) {
      if (task.executed) throw new ConflictError(check.reason);
      const actionId = await getAuditActionId(trx, "popup - unavailable task");
      await logAction(trx, userId, actionId, {
        projectId: task.project,
        taskId: task.task_id,
      });
      return { error: check.reason };
    }

    const updated = await spendBudgetOnTask(
      trx,
      task.project,
      task.cost,
      task.value,
    );
    if (!updated) {
      const actionId = await getAuditActionId(trx, "popup - unavailable task");
      await logAction(trx, userId, actionId, {
        projectId: task.project,
        taskId: task.task_id,
      });
      return { error: messages[409].insufficientBudget };
    }

    await markExecuted(trx, task.task_id);

    const taskCompletedActionId = await getAuditActionId(trx, "task completed");
    await logAction(trx, userId, taskCompletedActionId, {
      projectId: task.project,
      taskId: task.task_id,
    });

    if (task.cost !== 0) {
      const budgetChangedActionId = await getAuditActionId(trx, "budget changed");
      await logAction(trx, userId, budgetChangedActionId, {
        projectId: task.project,
        taskId: task.task_id,
      });
    }
    if (task.value !== 0) {
      const valueChangedActionId = await getAuditActionId(trx, "value changed");
      await logAction(trx, userId, valueChangedActionId, {
        projectId: task.project,
        taskId: task.task_id,
      });
    }
    await logProjectCompletion(trx, userId, task.project);

    return { project: updated };
  });

  // Throw after committing so rejected attempts keep their audit record.
  if (result.error !== undefined) throw new ConflictError(result.error);
  ctx.body = result.project;
}
