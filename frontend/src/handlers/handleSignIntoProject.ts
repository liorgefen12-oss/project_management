import { useSignInToProject, useSignOutOfProject } from "../API/hooks/index";
import { useOpenProject, useProjectId } from "../path_navigation/useProjectUrl";

/** Returns a function that signs out of the open project (if any) and into another one. */
export function useSignIntoProjectHandler() {
  const projectId = useProjectId();
  const openProject = useOpenProject();
  const signIn = useSignInToProject();
  const signOut = useSignOutOfProject();

  const isOpening = signIn.isPending || signOut.isPending;

  const signIntoProject = async (nextId: string) => {
    if (nextId === projectId) return;
    if (projectId) {
      //user is already signed into a project
      try {
        await signOut.mutateAsync(projectId);
      } catch {
        return; // The mutation hook displays the error; keep the current project open.
      }
    }
    // Stay on the current board until the new project is ready, so the page doesn't
    try {
      await signIn.mutateAsync(nextId);
      openProject(nextId);
    } catch {
      // Already signed out of the previous project, so don't leave its board open.
      if (projectId) openProject(null);
    }
  };

  return { signIntoProject, isOpening };
}
