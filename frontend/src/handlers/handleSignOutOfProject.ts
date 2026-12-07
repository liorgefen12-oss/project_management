import { useSignOutOfProject } from "../API/hooks/index";
import { useOpenProject, useProjectId } from "../path_navigation/useProjectUrl";
import { runSessionAction } from "./runSessionAction";

/** Returns a function that signs out of the open project and goes back to the project selection page. */
export function useSignOutOfProjectHandler() {
  const signOut = useSignOutOfProject();
  const projectId = useProjectId();
  const openProject = useOpenProject();

  const leaveProject = () => {
    if (!projectId) return;
    const action = async () => {
      await signOut.mutateAsync(projectId);
      openProject(null);
    };
    return runSessionAction(action, "Could not leave the project.");
  };

  return { leaveProject, isLeaving: signOut.isPending };
}
