import { errorMessage } from "../API/apiErrorClass";
import { useMoveTask } from "../API/hooks/allHooks";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import { useBoardMessageStore } from "../store/useBoardMessageStore";

/** Move a task of the open project to another position on the board. */
export function useMoveTaskHandler() {
  const projectId = useRequiredProjectId();
  const move = useMoveTask(projectId);

  function moveTask(taskId: string, position: number) {
    move.mutate(
      { taskId, position },
      {
        onError: (err) => {
          useBoardMessageStore
            .getState()
            .showMessage("Order unavailable", errorMessage(err));
        },
      },
    );
  }

  return { moveTask, isMoving: move.isPending };
}
