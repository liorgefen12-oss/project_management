import { useState } from "react";
import { errorMessage } from "../API/apiErrorClass";
import { useProject } from "../API/projects/useProject";
import { useProjectTasks } from "../API/projects/useProjectTasks";
import { useProjectCompletion } from "../API/projects/useProjectCompletion";
import { useCompleteProject } from "../API/projects/useCompleteProject";
import { useExecuteTask } from "../API/tasks/useExecuteTask";
import { useMoveTask } from "../API/tasks/useMoveTask";
import type { BoardTask, Project } from "../API/types";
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

type ProjectBoardProps = {
  projectId: string;
  projects: Project[];
  onSelectProject: (projectId: string) => void;
  onLeaveProject: () => void;
  onLogout: () => void;
  busy: boolean;
  actionError?: string;
};

// Which form pop up is open: create-task , edit-task, edit-project, or an error message
type Dialog =
  | { kind: "create" }
  | { kind: "edit"; taskId: string }
  | { kind: "edit-project" }
  | { kind: "message"; title: string; message: string };

export default function ProjectBoard({
  projectId,
  projects,
  onSelectProject,
  onLeaveProject,
  onLogout,
  busy,
  actionError,
}: ProjectBoardProps) {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const project = useProject(projectId);
  const allTasks = useProjectTasks(projectId);
  const execute = useExecuteTask(projectId);
  const move = useMoveTask(projectId);
  const completion = useProjectCompletion(projectId);
  const complete = useCompleteProject(projectId);

  function closeDialog() {
    setDialog(null);
  }

  //------user action handlers-------------
  function handleExecute(taskId: string) {
    const task = allTasks.data?.find((candidate) => candidate.task_id === taskId);
    const taskById = new Map<string, BoardTask>(
      (allTasks.data ?? []).map((candidate) => [candidate.task_id, candidate]),
    );
    if (
      !task ||
      task.executed ||
      task.predecessor_ids.some(
        ({ predecessor_id }) => !taskById.get(predecessor_id)?.executed,
      )
    ) {
      return;
    }

    execute.mutate(taskId, {
      onError: (err) => {
        setDialog({
          kind: "message",
          title: "Task unavailable",
          message: errorMessage(err),
        });
      },
    });
  }

  function handleMove(taskId: string, position: number) {
    move.mutate(
      { taskId: taskId, position: position },
      {
        onError: (err) => {
          setDialog({
            kind: "message",
            title: "Order unavailable",
            message: errorMessage(err),
          });
        },
      },
    );
  }

  function handleCompleteProject() {
    complete.mutate(undefined, {
      onError: (err) => {
        setDialog({
          kind: "message",
          title: "Project cannot be completed",
          message: errorMessage(err),
        });
      },
    });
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

  if (project.error || allTasks.error) {
    return (
      <div className="board-page">
        {header}
        <ErrorMessage message={actionError} />
        <p role="alert" className="alert">
          Could not load the board:{" "}
          {errorMessage(project.error || allTasks.error)}
        </p>
      </div>
    );
  }

  if (!project.data || !allTasks.data) {
    return (
      <div className="board-page">
        {header}
        <ErrorMessage message={actionError} />
        <p className="muted">Loading…</p>
      </div>
    );
  }

  const tasks = allTasks.data;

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
  }

  // The id of the task being executed right now (if any), so its card shows a spinner
  let executingTaskId = undefined;
  if (execute.isPending) {
    executingTaskId = execute.variables;
  }

  return (
    <div className="board-page">
      {header}
      <ErrorMessage message={actionError} />
      <div className="board-layout">
        <div className="board-main">
          <ProjectDescription
            project={project.data}
            steps={totalSteps}
            spent={spent}
            taskCount={tasks.length}
            executedCount={executedCount}
            onEdit={() => setDialog({ kind: "edit-project" })}
            completion={completion.data}
            completionLoading={completion.isPending}
            onComplete={handleCompleteProject}
            completing={complete.isPending}
          />
          <TasksBoard
            tasks={shownTasks}
            tasksById={tasksById}
            filter={filter}
            onFilterChange={setFilter}
            onExecute={handleExecute}
            onEdit={(taskId) => setDialog({ kind: "edit", taskId: taskId })}
            onMove={handleMove}
            onCreate={() => setDialog({ kind: "create" })}
            executingTaskId={executingTaskId}
            moving={move.isPending}
            readOnly={project.data.completed}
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
        <ProjectEditDialog project={project.data} onClose={closeDialog} />
      )}
      {dialog !== null && dialog.kind === "message" && (
        <Popup title={dialog.title} onClose={closeDialog}>
          <p>{dialog.message}</p>
        </Popup>
      )}
    </div>
  );
}
