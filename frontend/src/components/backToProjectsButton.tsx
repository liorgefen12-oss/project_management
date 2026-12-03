import { useSignOutOfProjectHandler } from "../handlers/allHandlers";
import { useSessionStore } from "../store/useSessionStore";

export default function BackToProjectsButton() {
  const leaveProject = useSignOutOfProjectHandler();
  const busy = useSessionStore((s) => s.busy);

  return (
    <button
      type="button"
      className="btn btn--secondary"
      onClick={leaveProject}
      disabled={busy}
      title="Leave this project and choose another one"
    >
      ← Back to all projects
    </button>
  );
}
