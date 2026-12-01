import type { Context } from "koa";
import type { z } from "zod";
import { setHttpStatus } from "../../functions/setHttpStatus.js";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/allQueries.js";
import { spendBudgetOnTask } from "../../database/queries/allQueries.js";
import { ConflictError, Entity, NotFoundError } from "../../errorClasses.js";
import {
  getTaskById,
  getTaskByIdForUpdate,
  markExecuted,
  getProjectByIdForUpdate,
} from "../../database/queries/allQueries.js";
import { canExecuteTask } from "../../functions/businessRules/taskExecutionRules.js";
import type { idParamSchema } from "../../schemas/schemas.js";
import { refreshGoals } from "../../database/queries/projects/refreshProjectGoalsMet.js";
import { ACTION_IDS } from "../../database/actionIDs.js";

export async function executeTask(ctx: Context) {
  const { params } = ctx.state.validated as {
    params: z.infer<typeof idParamSchema>;
  };
  const userId = ctx.state.userId;

  const result = await ctx.database.transaction().execute(async (trx) => {
    const initialTask = await getTaskById(trx, params.id);
    if (!initialTask) throw new NotFoundError(Entity.Task, params.id);
    const task = await getTaskByIdForUpdate(trx, params.id);

    if (!task) throw new NotFoundError(Entity.Task, params.id);
    const project = await getProjectByIdForUpdate(trx, task.project);
    if (project?.completed) throw new ConflictError("projectCompleted");
    const check = await canExecuteTask(trx, task);
    if (!check.executable) {
      if (task.executed) throw new ConflictError("taskAlreadyExecuted");
      await logAction(trx, userId, ACTION_IDS.POPUP_UNAVAILABLE_TASK, {
        projectId: task.project,
        taskId: task.task_id,
      });
      return {
        error: {
          violation: check.violation!,
          taskName: check.taskName,
        },
      };
    }

    const updated = await spendBudgetOnTask(
      trx,
      task.project,
      task.cost,
      task.value,
    );
    if (!updated) {
      await logAction(trx, userId, ACTION_IDS.POPUP_UNAVAILABLE_TASK, {
        projectId: task.project,
        taskId: task.task_id,
      });
      return { error: { violation: "insufficientBudget" as const } };
    }

    await markExecuted(trx, task.task_id);

    await logAction(trx, userId, ACTION_IDS.TASK_COMPLETED, {
      projectId: task.project,
      taskId: task.task_id,
    });

    if (task.cost !== 0 || task.value !== 0) {
      await logAction(trx, userId, ACTION_IDS.PROJECT_UPDATED, {
        projectId: task.project,
        taskId: task.task_id,
      });
    }
    return { project: updated };
  });

  // Throw after committing so rejected attempts keep their audit record.
  if (result.error !== undefined)
    throw new ConflictError(result.error.violation);
  ctx.body = result.project;
  setHttpStatus(ctx, 200);
}
