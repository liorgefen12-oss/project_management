import { useState } from "react";
import type { BoardTask, Project, ProjectCompletion } from "../API/types";
import {
  AuditLogsPanel,
  ErrorMessage,
  ProjectEditDialog,
  Popup,
  ProjectDescription,
  ProjectHeader,
  CreateTaskForm,
  EditTaskForm,
  TasksBoard,
} from "../components/components";
import type { TaskFilter } from "../components/tasksBoard";
import "../styles/ProjectBoard.css";

//----------types---------

// Error popup content, set by the container when a board action fails
export type BoardMessage = { title: string; message: string };

// Props only: the data and the action handlers come from ProjectBoardContainer
type ProjectBoardProps = {
  projectId: string;
  projects: Project[];
  onSelectProject: (projectId: string) => void;
  onLeaveProject: () => void;
  onLogout: () => void;
  busy: boolean;
  actionError?: string;
  project?: Project;
  tasks?: BoardTask[];
  loadError?: string;
  completion?: ProjectCompletion;
  completionLoading: boolean;
  completing: boolean;
  executingTaskId?: string;
  moving: boolean;
  onExecute: (taskId: string) => void;
  onMove: (taskId: string, position: number) => void;
  onCompleteProject: () => void;
  message: BoardMessage | null;
  onCloseMessage: () => void;
};

// Which form pop up is open: create-task , edit-task or edit-project
type Dialog =
  | { kind: "create" }
  | { kind: "edit"; taskId: string }
  | { kind: "edit-project" };

export default function ProjectBoard({
  projectId,
  projects,
  onSelectProject,
  onLeaveProject,
  onLogout,
  busy,
  actionError,
  project,
  tasks,
  loadError,
  completion,
  completionLoading,
  completing,
  executingTaskId,
  moving,
  onExecute,
  onMove,
  onCompleteProject,
  message,
  onCloseMessage,
}: ProjectBoardProps) {
  // UI-only state: which filter is chosen and which form is open
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [dialog, setDialog] = useState<Dialog | null>(null);

  function closeDialog() {
    setDialog(null);
  }

  const header = (
    <ProjectHeader
      projects={projects}
      projectId={projectId}
      onSelectProject={onSelectProject}
      onLeaveProject={onLeaveProject}
      onLogout={onLogout}
      busy={busy}
    />
  );

  if (loadError) {
    return (
      <div className="board-page">
        {header}
        <ErrorMessage message={actionError} />
        <p role="alert" className="alert">
          Could not load the board: {loadError}
        </p>
      </div>
    );
  }

  if (!project || !tasks) {
    return (
      <div className="board-page">
        {header}
        <ErrorMessage message={actionError} />
        <p className="muted">Loading…</p>
      </div>
    );
  }

  // Tasks shown on the board, depending on the filter
  const shownTasks = [];
  for (const task of tasks) {
    if (filter === "all") {
      shownTasks.push(task);
    } else if (filter === "executed" && task.executed) {
      shownTasks.push(task);
    } else if (filter === "open" && !task.executed) {
      shownTasks.push(task);
    }
  }

  // Totals for the project description
  let totalSteps = 0;
  let spent = 0;
  let executedCount = 0;
  for (const task of tasks) {
    if (task.executed) {
      executedCount += 1;
      totalSteps += task.steps;
      spent += task.cost;
    }
  }

  // task id -> task, so cards can show predecessor names and positions
  const tasksById = new Map<string, BoardTask>();
  for (const task of tasks) {
    tasksById.set(task.task_id, task);
  } //todo - move array to map directly

  return (
    <div className="board-page">
      {header}
      <ErrorMessage message={actionError} />
      <div className="board-layout">
        <div className="board-main">
          <ProjectDescription
            project={project}
            steps={totalSteps}
            spent={spent}
            taskCount={tasks.length}
            executedCount={executedCount}
            onEdit={() => setDialog({ kind: "edit-project" })}
            completion={completion}
            completionLoading={completionLoading}
            onComplete={onCompleteProject}
            completing={completing}
          />
          <TasksBoard
            tasks={shownTasks}
            tasksById={tasksById}
            filter={filter}
            onFilterChange={setFilter}
            onExecute={onExecute}
            onEdit={(taskId) => setDialog({ kind: "edit", taskId: taskId })}
            onMove={onMove}
            onCreate={() => setDialog({ kind: "create" })}
            executingTaskId={executingTaskId}
            moving={moving}
            readOnly={project.completed}
          />
        </div>
        <AuditLogsPanel projectId={projectId} tasksById={tasksById} />
      </div>
      {dialog !== null && dialog.kind === "create" && (
        <CreateTaskForm
          projectId={projectId}
          tasks={tasks}
          onClose={closeDialog}
        />
      )}
      {dialog !== null && dialog.kind === "edit" && (
        <EditTaskForm
          taskId={dialog.taskId}
          tasks={tasks}
          onClose={closeDialog}
        />
      )}
      {dialog !== null && dialog.kind === "edit-project" && (
        <ProjectEditDialog project={project} onClose={closeDialog} />
      )}
      {message !== null && (
        <Popup title={message.title} onClose={onCloseMessage}>
          <p>{message.message}</p>
        </Popup>
      )}
    </div>
  );
}
