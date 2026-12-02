import { useEffect, useState } from "react";
import { errorMessage } from "../API/apiErrorClass";
import {
  useProjects,
  useSignInToProject,
  useSignOutOfProject,
  useLogout,
} from "../API/hooks/allHooks";
import { useGlobalStore } from "../store/useGlobalStore";
import {
  handleSignIntoProject,
  handleLogout,
  handleSignOutOfProject,
} from "../handlers/allHandlers";
import UserLoggedIn from "../pages/userLoggedIn";

// Opens once a user is logged in: the projects list, which project is open,
// switching/leaving projects and logging out
export default function UserLoggedInContainer() {
  const projectId = useGlobalStore((state) => state.projectId);
  const setProjectId = useGlobalStore((state) => state.setProjectId);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false); //busy - another action is running
  const projects = useProjects();
  const signIn = useSignInToProject();
  const signOut = useSignOutOfProject();
  const logout = useLogout();

  // A project remembered from before a refresh may no longer exist
  const projectMissing =
    !!projectId &&
    projects.isSuccess &&
    !projects.isFetching &&
    !projects.data.some((project) => project.project_id === projectId);

  useEffect(() => {
    if (projectMissing) setProjectId(null);
  }, [projectMissing, setProjectId]);

  const sessionContext = {
    projectId,
    busy,
    setBusy,
    setError,
    setProjectId,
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
