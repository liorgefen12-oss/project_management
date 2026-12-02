import { useEffect, useState } from "react";
import { errorMessage } from "./src/API/apiErrorClass.js";
import {
  useProjects,
  useSignInToProject,
  useSignOutOfProject,
  useCurrentUser,
  useLogout,
} from "./src/API/hooks/allHooks";
import Login from "./src/pages/login.js";
import UserLoggedIn from "./src/pages/userLoggedIn.js";
import { useGlobalStore } from "./src/store/useGlobalStore.js";
import {
  selectProject,
  handleLogout,
  leaveProject,
} from "./src/handlers/allHandlers.js";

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
