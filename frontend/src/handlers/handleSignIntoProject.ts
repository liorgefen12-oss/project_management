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
    try {
      if (projectId) {
        //user is already signed into a project
        await signOut.mutateAsync(projectId);
        openProject(null);
      }
      await signIn.mutateAsync(nextId);
      openProject(nextId);
    } catch {
      // Mutation hooks already display the error; stop the remaining navigation.
    }
  };

  return { signIntoProject, isOpening };
}
