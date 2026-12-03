import { errorMessage } from "../API/apiErrorClass";
import { useCompleteProject } from "../API/hooks/allHooks";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import { useBoardMessageStore } from "../store/useBoardMessageStore";

/** Mark the open project as completed. */
export function useCompleteProjectHandler() {
  const projectId = useRequiredProjectId();
  const complete = useCompleteProject(projectId);

  function completeProject() {
    complete.mutate(undefined, {
      onError: (err) => {
        useBoardMessageStore
          .getState()
          .showMessage("Project cannot be completed", errorMessage(err));
      },
    });
  }

  return { completeProject, isCompleting: complete.isPending };
}
