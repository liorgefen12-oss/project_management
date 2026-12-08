import { useLogout, useSignOutOfProject } from "../API/hooks/index";
import { useProjectId } from "../path_navigation/useProjectUrl";

/** Returns a function that signs out of the open project (if any) and logs out. */
export function useLogoutHandler() {
  const projectId = useProjectId();
  const signOut = useSignOutOfProject();
  const logout = useLogout();

  // No navigation here: once logged out, AuthContainer takes the history back to /login
  const logOut = async () => {
    try {
      if (projectId) {
        // The hook reports sign-out failures, but they must not prevent logout.
        await signOut.mutateAsync(projectId).catch(() => undefined);
      }
      await logout.mutateAsync();
    } catch {
      // The logout mutation hook already displays the error.
    }
  };

  return { logout: logOut, isLoggingOut: signOut.isPending || logout.isPending };
}
