import { useCompleteProject } from "../API/hooks/index";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";

/** Mark the open project as completed. */
export function useCompleteProjectHandler() {
  const projectId = useRequiredProjectId();
  const complete = useCompleteProject(projectId);

  function completeProject() {
    complete.mutate();
  }

  return { completeProject, isCompleting: complete.isPending };
}
