import type { Transaction } from "kysely";
import { refreshProjectGoalsMet } from "../../database/queries/allQueries.js";
import type { Database } from "../../database/interfaces.js";

// Refresh goal status after task execution. Completion is an explicit user action.
export async function logProjectCompletion(
  trx: Transaction<Database>,
  projectId: string,
) {
  await refreshProjectGoalsMet(trx, projectId);
}
