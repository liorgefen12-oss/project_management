import { useEffect, useState } from "react";
import { errorMessage } from "../API/apiErrorClass";
import {
  useProjects,
  useSignInToProject,
  useSignOutOfProject,
  useLogout,
} from "../API/hooks/allHooks";
import {
  handleSignIntoProject,
  handleLogout,
  handleSignOutOfProject,
} from "../handlers/allHandlers";
import UserLoggedIn from "../pages/userLoggedIn";
import { useLogoutOnBackToLogin } from "../path_navigation/loginBase";
import { useProjectUrl } from "../path_navigation/useProjectUrl";

// Opens once a user is logged in: the projects list, which project is open,
// switching/leaving projects and logging out
export default function UserLoggedInContainer() {
  // The open project comes from the url; opening/closing a project changes the url
  const { projectId, openProject } = useProjectUrl();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false); //busy - another action is running
  const projects = useProjects();
  const signIn = useSignInToProject();
  const signOut = useSignOutOfProject();
  const logout = useLogout();

  // Back to the /login base page: sign out of the open project (best effort), then log out
  useLogoutOnBackToLogin(async () => {
    if (projectId) await signOut.mutateAsync(projectId).catch(() => undefined);
    await logout.mutateAsync();
  });
  // The project in the url may not exist (typed by hand, or deleted)
  const projectMissing =
    !!projectId &&
    projects.isSuccess &&
    !projects.isFetching &&
    !projects.data.some((project) => project.project_id === projectId);

  useEffect(() => {
    if (projectMissing) openProject(null, true); // back to the list, replacing the bad url
  }, [projectMissing, openProject]);

  const sessionContext = {
    projectId,
    busy,
    setBusy,
    setError,
    setProjectId: (nextId: string | null) => openProject(nextId),
    signOutOfProject: signOut.mutateAsync,
  };

  const onSelectProject = (nextId: string) =>
    handleSignIntoProject(nextId, {
      ...sessionContext,
      signInToProject: signIn.mutateAsync,
    });

  const onLogout = () =>
    handleLogout({ ...sessionContext, logout: () => logout.mutateAsync() });

  const onLeaveProject = () => handleSignOutOfProject(sessionContext);

  return (
    <UserLoggedIn
      projectId={projectMissing ? null : projectId}
      projects={projects.data ?? []}
      projectsLoading={projects.isPending}
      projectsError={
        projects.isError ? errorMessage(projects.error) : undefined
      }
      onRetry={() => {
        void projects.refetch();
      }}
      onSelectProject={onSelectProject}
      onLeaveProject={onLeaveProject}
      onLogout={onLogout}
      busy={busy}
      error={error}
    />
  );
}
