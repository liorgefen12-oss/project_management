import { errorMessage } from "../API/ErrorClasses";
import { useProjects } from "../API/hooks/index";
import { AppHeader, ErrorMessage } from "../components/index.js";
import { useGlobalStore } from "../stores/useGlobalStore";
import ProjectBoard from "./projectBoard";
import SignIntoProject from "./signIntoProject";

type UserLoggedInPageProps = {
  // The open project, already checked by the container (null if none or it doesn't exist)
  projectId: string | null;
};

export default function UserLoggedInPage({ projectId }: UserLoggedInPageProps) {
  const projects = useProjects();
  const error = useGlobalStore((state) => state.error);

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
