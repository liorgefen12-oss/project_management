import { useEffect, useState } from "react";
import { errorMessage } from "../API/apiErrorClass";
import { useProjects } from "../API/projects/useProjects";
import { useSignInToProject } from "../API/projects/useSignInToProject";
import { useSignOutOfProject } from "../API/projects/useSignOutOfProject";
import { useCurrentUser } from "../API/users/useCurrentUser";
import { useLogout } from "../API/users/useLogout";
import Login from "../pages/login";
import UserLoggedIn from "../pages/userLoggedIn";
import { useGlobalStore } from "../store/useGlobalStore";
import {
  selectProject,
  handleLogout,
  leaveProject,
} from "../functions/functions.js";

export default function Container() {
  const { isPending } = useCurrentUser();
  const user = useGlobalStore((state) => state.user);

  if (isPending) return <p className="center-page muted">Loading...</p>;
  if (!user) return <Login />;

  return <UserLoggedInContainer key={user.user_id} />;
}

function UserLoggedInContainer() {
  const projectId = useGlobalStore((state) => state.projectId);
  const setProjectId = useGlobalStore((state) => state.setProjectId);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const projects = useProjects();
  const signIn = useSignInToProject();
  const signOut = useSignOutOfProject();
  const logout = useLogout();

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
    selectProject(nextId, {
      ...sessionContext,
      signInToProject: signIn.mutateAsync,
    });

  const onLogout = () =>
    handleLogout({ ...sessionContext, logout: () => logout.mutateAsync() });

  const onLeaveProject = () => leaveProject(sessionContext);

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
      onEnter={onSelectProject}
      onSelectProject={onSelectProject}
      onLeaveProject={onLeaveProject}
      onLogout={onLogout}
      busy={busy}
      error={error}
    />
  );
}
