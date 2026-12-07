import { AppHeader, ErrorMessage } from "../components/index.js";
import ChooseExistingProject from "../components/chooseExistingProject";
import CreateProject from "../components/createProject";
import { useGlobalStore } from "../stores/useGlobalStore.js";
import "../styles/input.css";
import "../styles/ProjectHeader.css";
import "../styles/SignIntoProject.css";

export default function SignIntoProject() {
  const error = useGlobalStore((state) => state.error);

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
