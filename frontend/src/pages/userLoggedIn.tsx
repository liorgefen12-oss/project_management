import type { Project } from "../API/types";
import { AppHeader, ErrorMessage } from "../components/components.js";
import EditProject from "./editProject";
import SignIntoProject from "./signIntoProject";

type UserLoggedInProps = {
  projectId: string | null;
  projects: Project[];
  projectsLoading: boolean;
  projectsError?: string;
  onRetry: () => void;
  onEnter: (projectId: string) => void;
  onSelectProject: (projectId: string) => void;
  onLeaveProject: () => void;
  onLogout: () => void;
  busy: boolean;
  error?: string;
};

export default function UserLoggedIn({
  projectId,
  projects,
  projectsLoading,
  projectsError,
  onRetry,
  onEnter,
  onSelectProject,
  onLeaveProject,
  onLogout,
  busy,
  error,
}: UserLoggedInProps) {
  if (projectsLoading || projectsError) {
    return (
      <>
        <AppHeader onLogout={onLogout} disabled={busy} />
        <ErrorMessage message={error} />
        <main className="center-page">
          {projectsLoading ? (
            <p className="muted">Loading projects...</p>
          ) : (
            <section className="panel">
              <p role="alert" className="alert">
                Could not load projects: {projectsError}
              </p>
              <button
                type="button"
                className="btn"
                onClick={onRetry}
              >
                Retry
              </button>
            </section>
          )}
        </main>
      </>
    );
  }

  if (projectId) {
    return (
      <EditProject
        key={projectId}
        projectId={projectId}
        projects={projects}
        onSelectProject={onSelectProject}
        onLeaveProject={onLeaveProject}
        onLogout={onLogout}
        busy={busy}
        actionError={error}
      />
    );
  }

  return (
    <SignIntoProject
      projects={projects}
      onEnter={onEnter}
      onLogout={onLogout}
      busy={busy}
      error={error}
    />
  );
}
