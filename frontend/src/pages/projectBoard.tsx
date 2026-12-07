import { useEffect } from "react";
import { errorMessage } from "../API/ErrorClasses";
import {
  useProject,
  useProjectProperties,
  useProjectTasks,
} from "../API/hooks/index";
import {
  AuditLogsPanel,
  ErrorMessage,
  Popup,
  ProjectDescription,
  ProjectHeader,
  TasksBoard,
} from "../components";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import { useBoardMessageStore } from "../stores/useBoardMessageStore";
import { useGlobalStore } from "../stores/useGlobalStore";
import "../styles/ProjectBoard.css";

// The open project's board. Lays out the board's sections; each section loads its own data
// and runs its own actions, so nothing has to be passed down here.
export default function ProjectBoard() {
  const projectId = useRequiredProjectId();
  const project = useProject(projectId);
  const tasks = useProjectTasks(projectId);
  const properties = useProjectProperties(projectId);
  const actionError = useGlobalStore((state) => state.error);
  const message = useBoardMessageStore((state) => state.message);
  const closeMessage = useBoardMessageStore((state) => state.closeMessage);

  // Don't carry an error popup over to another project's board
  useEffect(() => () => useBoardMessageStore.getState().closeMessage(), []);

  const loadError = project.error || tasks.error || properties.error;

  let content;
  if (loadError) {
    content = (
      <p role="alert" className="alert">
        Could not load the board: {errorMessage(loadError)}
      </p>
    );
  } else if (!project.data || !tasks.data || !properties.data) {
    content = <p className="muted">Loading…</p>;
  } else {
    content = (
      <div className="board-layout">
        <div className="board-main">
          <ProjectDescription />
          <TasksBoard />
        </div>
        <AuditLogsPanel />
      </div>
    );
  }

  return (
    <div className="board-page">
      <ProjectHeader />
      <ErrorMessage message={actionError} />
      {content}
      {message !== null && (
        <Popup title={message.title} onClose={closeMessage}>
          <p>{message.message}</p>
        </Popup>
      )}
    </div>
  );
}
