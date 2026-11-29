import type { Project } from "../API/types";
import AppHeader from "./appHeader";
import BackToProjectsButton from "./backToProjectsButton";
import ProjectDropdown from "./projectDropdown";

type ProjectHeaderProps = {
  projects: Project[];
  projectId: string;
  onSelectProject: (projectId: string) => void;
  onLeaveProject: () => void;
  onLogout: () => void;
  busy: boolean;
};

export default function ProjectHeader({
  projects,
  projectId,
  onSelectProject,
  onLeaveProject,
  onLogout,
  busy,
}: ProjectHeaderProps) {
  return (
    <AppHeader onLogout={onLogout} disabled={busy}>
      <div className="project-header__switch">
        <ProjectDropdown
          projects={projects}
          value={projectId}
          onChange={onSelectProject}
          variant="small"
          disabled={busy}
        />{" "}
        <span></span>
        <BackToProjectsButton onClick={onLeaveProject} disabled={busy} />
      </div>
    </AppHeader>
  );
}
