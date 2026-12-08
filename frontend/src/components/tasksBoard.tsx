import { useState } from "react";
import { useProject, useProjectTasks } from "../API/hooks/index";
import { useMoveTaskHandler } from "../handlers/index";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import TaskCard from "./taskCard";
import { CreateTaskForm } from "./taskForm";
import { useGlobalStore } from "../stores/useGlobalStore";

type TaskFilter = "all" | "open" | "executed";

const filters: { value: TaskFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "executed", label: "Executed" },
];

export default function TasksBoard() {
  const projectId = useRequiredProjectId();
  const inProgress = useGlobalStore((s) => s.inProgress.includes(projectId));
  const allTasks = useProjectTasks(projectId).data ?? [];
  // A completed project's board can't be changed
  const readOnly = useProject(projectId).data?.completed ?? false;
  const { moveTask: onMove, isMoving: moving } = useMoveTaskHandler();
  const [statusFilter, setStatusFilter] = useState<TaskFilter>("all");
  const [creating, setCreating] = useState(false);
  const [draggedId, setDraggedId] = useState<string>();
  const [dropPosition, setDropPosition] = useState<number>();
  // Positions are only contiguous on the unfiltered board
  const canReorder = statusFilter === "all" && !moving && !readOnly && !inProgress;

  // Tasks shown on the board, depending on the filter
  const visibleTasks = allTasks.filter(
    (task) =>
      statusFilter === "all" ||
      (statusFilter === "executed" && task.executed) ||
      (statusFilter === "open" && !task.executed),
  );

  function endDrag() {
    setDraggedId(undefined);
    setDropPosition(undefined);
  }

  function drop(position: number) {
    const dragged = visibleTasks.find((task) => task.task_id === draggedId);
    endDrag();
    if (canReorder && dragged && dragged.position !== position)
      onMove(dragged.task_id, position);
  }

  return (
    <section className="panel" aria-label="Tasks board">
      <div className="tasks-board__head">
        <h2 className="panel__title">Tasks</h2>
        <div
          className="tasks-board__filters"
          role="group"
          aria-label="Filter tasks"
        >
          {filters.map((f) => (
            //for each filter, display as html element
            <button
              key={f.value}
              type="button"
              className={`tasks-board__filter${statusFilter === f.value ? " tasks-board__filter--active" : ""}`}
              aria-pressed={statusFilter === f.value}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {!readOnly && (
          <button
            type="button"
            className="btn"
            onClick={() => setCreating(true)}
          >
            + New task
          </button>
        )}
      </div>
      {canReorder && visibleTasks.length > 1 && (
        <p className="tasks-board__hint muted">
          Drag a card onto another position to reorder.
        </p>
      )}
      {visibleTasks.length === 0 ? (
        <p className="muted">No tasks to show.</p>
      ) : (
        <div className="tasks-board__grid">
          {visibleTasks.map((task) => (
            //show each task
            <div
              key={task.task_id}
              className={`tasks-board__cell${dropPosition === task.position ? " tasks-board__cell--drop" : ""}`}
              onDragOver={(event) => {
                if (!draggedId) return;
                event.preventDefault();
                setDropPosition(task.position);
              }}
              onDragLeave={(event) => {
                // Moving over the card's own children also fires dragleave
                if (
                  event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                )
                  return;
                setDropPosition(undefined);
              }}
              onDrop={(event) => {
                event.preventDefault();
                drop(task.position);
              }}
            >
              <TaskCard
                task={task}
                isDragging={draggedId === task.task_id}
                draggable={canReorder && !task.executed}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", task.task_id);
                  setDraggedId(task.task_id);
                }}
                onDragEnd={endDrag}
              />
            </div>
          ))}
        </div>
      )}
      {creating && <CreateTaskForm onClose={() => setCreating(false)} />}
    </section>
  );
}
