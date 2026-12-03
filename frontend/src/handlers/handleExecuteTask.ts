import { errorMessage } from "../API/apiErrorClass";
import { useExecuteTask, useProjectTasks } from "../API/hooks/allHooks";
import type { BoardTask } from "../API/types";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import { useBoardMessageStore } from "../store/useBoardMessageStore";

/** Execute a task of the open project, if it isn't executed yet and all its predecessors are. */
export function useExecuteTaskHandler() {
  const projectId = useRequiredProjectId();
  const tasks = useProjectTasks(projectId);
  const execute = useExecuteTask(projectId);

  function executeTask(taskId: string) {
    const task = tasks.data?.find((candidate) => candidate.task_id === taskId);
    const taskById = new Map<string, BoardTask>(
      (tasks.data ?? []).map((candidate) => [candidate.task_id, candidate]),
    );
    if (
      !task ||
      task.executed ||
      task.predecessor_ids.some(
        ({ predecessor_id }) => !taskById.get(predecessor_id)?.executed,
      )
    ) {
      return;
    }

    execute.mutate(taskId, {
      onError: (err) => {
        useBoardMessageStore
          .getState()
          .showMessage(
            "Task unavailable, could not be executed",
            errorMessage(err),
          );
      },
    });
  }

  return { executeTask, isExecuting: execute.isPending };
}
