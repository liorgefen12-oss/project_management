import { errorMessage } from "../apiErrorClass";
import { useCompleteProject } from "../API/hooks/index";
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
