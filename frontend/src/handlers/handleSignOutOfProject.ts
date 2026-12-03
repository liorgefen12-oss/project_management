import { useSignOutOfProject } from "../API/hooks/allHooks";
import { useOpenProject, useProjectId } from "../path_navigation/useProjectUrl";
import { runSessionAction } from "./runSessionAction";

/** Returns a function that signs out of the open project and goes back to the project selection page. */
export function useSignOutOfProjectHandler() {
  const projectId = useProjectId();
  const openProject = useOpenProject();
  const signOut = useSignOutOfProject();

  return () => {
    if (!projectId) return;
    return runSessionAction(async () => {
      await signOut.mutateAsync(projectId);
      openProject(null);
    }, "Could not leave the project.");
  };
}
