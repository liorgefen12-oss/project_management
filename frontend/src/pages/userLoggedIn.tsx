import { errorMessage } from "../API/apiErrorClass";
import { useProjects } from "../API/hooks/allHooks";
import { AppHeader, ErrorMessage } from "../components/components.js";
import { useSessionStore } from "../store/useSessionStore";
import ProjectBoard from "./projectBoard";
import SignIntoProject from "./signIntoProject";

type UserLoggedInProps = {
  // The open project, already checked by the container (null if none or it doesn't exist)
  projectId: string | null;
};

export default function UserLoggedIn({ projectId }: UserLoggedInProps) {
  const projects = useProjects();
  const error = useSessionStore((state) => state.error);

  if (projects.isPending || projects.isError) {
    return (
      <>
        <AppHeader />
        <ErrorMessage message={error} />
        <main className="center-page">
          {projects.isPending ? (
            <p className="muted">Loading projects...</p>
          ) : (
            <section className="panel">
              <p role="alert" className="alert">
                Could not load projects: {errorMessage(projects.error)}
              </p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  void projects.refetch();
                }}
              >
                Retry
              </button>
            </section>
          )}
        </main>
      </>
    );
  }

  // key: a different project gets a fresh board (filter, open dialogs, error popup)
  if (projectId) return <ProjectBoard key={projectId} />;

  return <SignIntoProject />;
}
