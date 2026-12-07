import { useSignOutOfProjectHandler } from "../handlers/index";

export default function BackToProjectsButton() {
  const { leaveProject, isLeaving } = useSignOutOfProjectHandler();

  return (
    <button
      type="button"
      className="btn btn--secondary"
      onClick={leaveProject}
      disabled={isLeaving}
      title="Leave this project and choose another one"
    >
      ← Back to all projects
    </button>
  );
}
