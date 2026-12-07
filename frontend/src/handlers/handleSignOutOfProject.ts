import { useSignOutOfProject } from "../API/hooks/index";
import { useOpenProject, useProjectId } from "../path_navigation/useProjectUrl";

/** Returns a function that signs out of the open project and goes back to the project selection page. */
export function useSignOutOfProjectHandler() {
  const signOut = useSignOutOfProject();
  const projectId = useProjectId();
  const openProject = useOpenProject();

  const leaveProject = async () => {
    if (!projectId) return;
    try {
      await signOut.mutateAsync(projectId);
      openProject(null);
    } catch {
      // The mutation hook displays the error; keep the current project open.
    }
  };

  return { leaveProject, isLeaving: signOut.isPending };
}
