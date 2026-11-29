import type { Transaction } from "kysely";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import {
  areAllProjectTasksExecuted,
  refreshProjectGoalsMet,
} from "../../database/queries/projects.js";
import type { Database } from "../../database/interfaces.js";

// Called after task execution while the transaction holds the project row lock.
export async function logProjectCompletion(
  trx: Transaction<Database>,
  userId: string,
  projectId: string,
) {
  await refreshProjectGoalsMet(trx, projectId);
  if (await areAllProjectTasksExecuted(trx, projectId)) {
    const actionId = await getAuditActionId(trx, "project completed");
    await logAction(trx, userId, actionId, {
      projectId,
    });
  }
}
