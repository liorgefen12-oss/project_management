import { useProjects } from "../API/hooks/index";
import { useSignIntoProjectHandler } from "../handlers/index";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import { useSessionStore } from "../store/useSessionStore";
import AppHeader from "./appHeader";
import BackToProjectsButton from "./backToProjectsButton";
import ProjectDropdown from "./projectDropdown";

// The board's header: switch to another project or go back to the project list
export default function ProjectHeader() {
  const projectId = useRequiredProjectId();
  const projects = useProjects();
  const selectProject = useSignIntoProjectHandler();
  const busy = useSessionStore((s) => s.busy);

  return (
    <AppHeader>
      <div className="project-header__switch">
        <ProjectDropdown
          projects={projects.data ?? []}
          value={projectId}
          onChange={selectProject}
          variant="small"
          disabled={busy}
        />{" "}
        <span></span>
        <BackToProjectsButton />
      </div>
    </AppHeader>
  );
}
