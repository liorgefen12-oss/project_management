import { useMoveTask } from "../API/hooks/index";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";

/** Move a task of the open project to another position on the board. */
export function useMoveTaskHandler() {
  const projectId = useRequiredProjectId();
  const move = useMoveTask(projectId);

  function moveTask(taskId: string, position: number) {
    move.mutate({ taskId, position });
  }

  return { moveTask, isMoving: move.isPending };
}
