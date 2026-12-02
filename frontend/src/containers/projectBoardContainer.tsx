import { useState } from "react";
import { errorMessage } from "../API/apiErrorClass";
import { Navigate, Route, Routes } from "react-router";
import {
  useProject,
  useProjectTasks,
  useProjectCompletion,
  useCompleteProject,
  useExecuteTask,
  useMoveTask,
} from "../API/hooks/allHooks";
import type { Project } from "../API/types";
import {
  handleCompleteProject,
  handleExecuteTask,
  handleMoveTask,
} from "../handlers/allHandlers";
import ProjectBoard, { type BoardMessage } from "../pages/projectBoard";

type ProjectBoardContainerProps = {
  projectId: string;
  projects: Project[];
  onSelectProject: (projectId: string) => void;
  onLeaveProject: () => void;
  onLogout: () => void;
  busy: boolean;
  actionError?: string;
};

// The open project's board: loads the project and its tasks,
// and runs the board actions (execute, move, complete)
export default function ProjectBoardContainer({
  projectId,
  projects,
  onSelectProject,
  onLeaveProject,
  onLogout,
  busy,
  actionError,
}: ProjectBoardContainerProps) {
  // Error popup shown when a board action fails
  if (!projectId) return <Navigate to="/login" replace />;

  const [message, setMessage] = useState<BoardMessage | null>(null);

  const project = useProject(projectId);
  const allTasks = useProjectTasks(projectId);
  const execute = useExecuteTask(projectId);
  const move = useMoveTask(projectId);
  const completion = useProjectCompletion(projectId);
  const complete = useCompleteProject(projectId);

  //------handler **callers**
  function showMessage(title: string, message: string) {
    setMessage({ title, message });
  }

  const onExecute = (taskId: string) =>
    handleExecuteTask(taskId, {
      tasks: allTasks.data,
      executeTask: execute.mutate,
      showMessage,
    });

  const onMove = (taskId: string, position: number) =>
    handleMoveTask(taskId, position, { moveTask: move.mutate, showMessage });

  const onCompleteProject = () =>
    handleCompleteProject({ completeProject: complete.mutate, showMessage });

  const loadError = project.error || allTasks.error;

  return (
    <ProjectBoard
      projectId={projectId}
      projects={projects}
      onSelectProject={onSelectProject}
      onLeaveProject={onLeaveProject}
      onLogout={onLogout}
      busy={busy}
      actionError={actionError}
      project={project.data}
      tasks={allTasks.data}
      loadError={loadError ? errorMessage(loadError) : undefined}
      completion={completion.data}
      completionLoading={completion.isPending}
      completing={complete.isPending}
      // The id of the task being executed right now (if any), so its card shows a spinner
      executingTaskId={execute.isPending ? execute.variables : undefined}
      moving={move.isPending}
      onExecute={onExecute}
      onMove={onMove}
      onCompleteProject={onCompleteProject}
      message={message}
      onCloseMessage={() => setMessage(null)}
    />
  );
}
