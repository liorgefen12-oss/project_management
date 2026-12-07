import { useLogout, useSignOutOfProject } from "../API/hooks/index";
import { useOpenProject, useProjectId } from "../path_navigation/useProjectUrl";
import { runSessionAction } from "./runSessionAction";

/** Returns a function that signs out of the open project (if any) and logs out. */
export function useLogoutHandler() {
  const projectId = useProjectId();
  const openProject = useOpenProject();
  const signOut = useSignOutOfProject();
  const logout = useLogout();

  const logOut = () =>
    runSessionAction(async () => {
      if (projectId) {
        //sign out of project before logging out; best effort, so a failure here never blocks logging out
        await signOut.mutateAsync(projectId).catch(() => undefined);
        openProject(null);
      }
      await logout.mutateAsync();
    }, "Could not log out.");

  return { logout: logOut, isLoggingOut: signOut.isPending || logout.isPending };
}
