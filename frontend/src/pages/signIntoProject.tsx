import { AppHeader, ErrorMessage } from "../components/components.js";
import ChooseExistingProject from "../components/chooseExistingProject";
import CreateProject from "../components/createProject";
import { useSessionStore } from "../store/useSessionStore";
import "../styles/input.css";
import "../styles/ProjectHeader.css";
import "../styles/SignIntoProject.css";

export default function SignIntoProject() {
  const error = useSessionStore((state) => state.error);

  return (
    <>
      <AppHeader />
      <ErrorMessage message={error} />
      <main className="project-entry">
        <ChooseExistingProject />
        <CreateProject />
      </main>
    </>
  );
}
