import type { Project } from "../API/types";
import { AppHeader, ErrorMessage } from "../components/components.js";
import ChooseExistingProject from "../components/chooseExistingProject";
import CreateProject from "../components/createProject";
import "../styles/input.css";
import "../styles/ProjectHeader.css";
import "../styles/SignIntoProject.css";

type SignIntoProjectProps = {
  projects: Project[];
  onEnter: (projectId: string) => void;
  onLogout: () => void;
  busy: boolean;
  error?: string;
};

export default function SignIntoProject({
  projects,
  onEnter,
  onLogout,
  busy,
  error,
}: SignIntoProjectProps) {
  return (
    <>
      <AppHeader onLogout={onLogout} disabled={busy} />
      <ErrorMessage message={error} />
      <main className="project-entry">
        <ChooseExistingProject
          projects={projects}
          onEnter={onEnter}
          busy={busy}
        />
        <CreateProject onEnter={onEnter} busy={busy} />
      </main>
    </>
  );
}
