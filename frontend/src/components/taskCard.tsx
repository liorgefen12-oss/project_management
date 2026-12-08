import { useState, type DragEvent } from "react";
import {
  useProject,
  useProjectTasksById,
  useTaskDescription,
} from "../API/hooks/index";
import { errorMessage } from "../API/ErrorClasses";
import type { BoardTask } from "../API/types";
import { useExecuteTaskHandler } from "../handlers/index";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import Popup from "./popup";
import { EditTaskForm } from "./taskForm";
import "../styles/TaskCard.css";
import { useGlobalStore } from "../stores/useGlobalStore";

// task: the card's task, from the board's list.
// Drag props: the drag state belongs to TasksBoard, which reorders the cards.
type TaskCardProps = {
  task: BoardTask;
  isDragging?: boolean;
  draggable?: boolean;
  onDragStart?: (event: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
};

export default function TaskCard({
  task,
  isDragging = false,
  draggable = false,
  onDragStart,
  onDragEnd,
}: TaskCardProps) {
  const projectId = useRequiredProjectId();
  const inProgress = useGlobalStore((s) => s.inProgress.includes(projectId));
  const tasksById =
    useProjectTasksById(projectId).data ?? new Map<string, BoardTask>();
  // A completed project's board can't be changed
  const readOnly = useProject(projectId).data?.completed ?? false;
  const { executeTask, isExecuting } = useExecuteTaskHandler();
  const [editing, setEditing] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const description = useTaskDescription(task.task_id, showDescription);
  const predecessorList = task.predecessor_ids
    .map((p) => {
      const predecessor = tasksById.get(p.predecessor_id);
      return {
        id: p.predecessor_id,
        name: predecessor?.task_name ?? "Unknown task",
        position: predecessor?.position,
        executed: predecessor?.executed ?? false,
      };
    })
    .sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity));
  const predecessorsTitle = predecessorList
    .map(
      (p) =>
        `#${p.position ?? "?"} ${p.name}${p.executed ? " (executed)" : " (waiting)"}`,
    )
    .join(", ");
  //display predecessor's name + execution status

  const blocked =
    !task.executed &&
    predecessorList.some((predecessor) => !predecessor.executed);

  const classes = [
    "task-card",
    task.executed && "task-card--executed",
    blocked && "task-card--disabled",
    isDragging && "task-card--dragging",
  ]
    .filter(Boolean)
    .join(" ");

  const executeLabel = task.executed
    ? "✓ Executed"
    : isExecuting
      ? "Executing…"
      : "Execute";
  const executeTitle = task.executed
    ? "This task was already executed"
    : blocked
      ? "Not available yet - predecessors must be executed first"
      : "Execute task";

  return (
    <article
      className={classes}
      title={task.description}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      aria-label={task.task_name}
    >
      <div className="task-card__top">
        <span className="task-card__badge">#{task.position}</span>
        <h3 className="task-card__name">{task.task_name}</h3>
        {!task.executed && !readOnly && (
          <button
            type="button"
            className="task-card__edit"
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
        )}
      </div>
      <button
        type="button"
        className="task-card__description-button"
        onClick={() => setShowDescription(true)}
        draggable={false}
      >
        View description
      </button>
      <div className="task-card__row task-card__row--split">
        <div>
          <span className="task-card__label">Cost</span>
          <span className="task-card__number task-card--cost">{task.cost}</span>
        </div>
        <div>
          <span className="task-card__label">Value</span>
          <span className="task-card__number task-card--value">
            {task.value}
          </span>
        </div>
      </div>
      <div className="task-card__row">
        <span className="task-card__label">Steps</span>
        <span className="task-card__number task-card--steps">{task.steps}</span>
      </div>
      <div className="task-card__row">
        <span className="task-card__label">Predecessors</span>
        {predecessorList.length === 0 ? (
          <span className="task-card__predecessors muted">None</span>
        ) : (
          <ul className="task-card__predecessors" title={predecessorsTitle}>
            {predecessorList.map((p) => (
              <li
                key={p.id}
                className={
                  p.executed
                    ? "task-card__predecessor--done"
                    : "task-card__predecessor--waiting"
                }
              >
                #{p.position ?? "?"} {p.name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="task-card__footer">
        <button
          type="button"
          className={`task-card__execute${task.executed ? " task-card__execute--done" : ""}`}
          onClick={() => executeTask(task.task_id)}
          disabled={task.executed || blocked || isExecuting || readOnly || inProgress}
          title={executeTitle}
          draggable={false}
        >
          {executeLabel}
        </button>
      </div>
      {showDescription && (
        <Popup
          title={`${task.task_name} description`}
          onClose={() => setShowDescription(false)}
        >
          {description.isPending ? (
            <p className="muted">Loading description…</p>
          ) : description.error ? (
            <p role="alert" className="alert">
              {errorMessage(description.error)}
            </p>
          ) : (
            <p>{description.data?.description || "No description provided."}</p>
          )}
        </Popup>
      )}
      {editing && (
        <EditTaskForm taskId={task.task_id} onClose={() => setEditing(false)} />
      )}
    </article>
  );
}
