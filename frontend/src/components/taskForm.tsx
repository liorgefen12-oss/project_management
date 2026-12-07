import { useState, type SubmitEvent } from "react";
import { errorMessage } from "../ErrorClasses";
import {
  useCreateTask,
  useEditTask,
  useProjectTasks,
  useTask,
} from "../API/hooks/index";
import type { BoardTask, EditTaskInput } from "../API/types";
import {
  constraintError,
  integerError,
  MAX_INTEGER,
  textError,
} from "../handlers/validateFormFields";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import type { ValidationError } from "../ErrorClasses";
import { useGlobalStore } from "../store/useGlobalStore";
import Popup from "./popup";
import "../styles/input.css";

type TaskFields = {
  task_name: string;
  description: string;
  cost: number;
  value: number;
  steps: number;
};

type TaskFormFields = Omit<TaskFields, "cost" | "value" | "steps"> & {
  cost: number | null;
  value: number | null;
  steps: number | null;
};

const emptyFields: TaskFormFields = {
  task_name: "",
  description: "",
  cost: null,
  value: null,
  steps: null,
};

type FieldsFormProps = {
  title: string;
  initial: TaskFormFields;
  // Tasks that may be chosen as predecessors (they must come earlier on the board)
  candidates: BoardTask[];
  // Pre-selected predecessors (the task's current ones when editing)
  initialPredecessorIds: string[];
  // Edits replace the predecessor list only when asked to
  predecessorsOptional: boolean;
  pending: boolean;
  error: string | null;
  onSubmit: (fields: TaskFields, predecessorIds: string[] | undefined) => void;
  onClose: () => void;
};

function TaskFieldsForm({
  title,
  initial,
  candidates,
  initialPredecessorIds,
  predecessorsOptional,
  pending,
  error,
  onSubmit,
  onClose,
}: FieldsFormProps) {
  const projectId = useRequiredProjectId();
  const busy = useGlobalStore((s) => s.busy.includes(projectId));
  const [fields, setFields] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [nativeError, setNativeError] = useState<ValidationError | null>(null);
  const nameError = textError(fields.task_name, "Task name", 50);
  const descriptionError = textError(
    fields.description,
    "Task description",
    250,
  );
  const costError = integerError(fields.cost, "Cost", 0);
  const valueError = integerError(fields.value, "Value", 0);
  const stepsError = integerError(fields.steps, "Steps", 1);
  const [changePredecessors, setChangePredecessors] =
    useState(!predecessorsOptional);
  const [predecessorIds, setPredecessorIds] = useState<string[]>(
    initialPredecessorIds,
  );

  function update<K extends keyof TaskFormFields>(
    key: K,
    value: TaskFormFields[K],
  ) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function togglePredecessor(taskId: string) {
    setPredecessorIds((ids) =>
      ids.includes(taskId)
        ? ids.filter((id) => id !== taskId)
        : [...ids, taskId],
    );
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const { cost, value, steps } = fields;
    if (
      nameError ||
      descriptionError ||
      costError ||
      valueError ||
      stepsError ||
      cost === null ||
      value === null ||
      steps === null ||
      pending ||
      busy
    )
      return;
    const invalid = constraintError(event.currentTarget);
    setNativeError(invalid);
    if (invalid) return;
    onSubmit(
      { ...fields, cost, value, steps },
      changePredecessors ? predecessorIds : undefined,
    );
  }

  const numberField = (
    key: "cost" | "value" | "steps",
    label: string,
    min: number,
  ) => {
    const fieldError = integerError(fields[key], label, min);
    return (
      <label className="field">
        <span className="field__label">{label}</span>
        <input
          className="field__input"
          type="number"
          min={min}
          max={MAX_INTEGER}
          step={1}
          required
          value={fields[key] ?? ""}
          aria-invalid={submitted && !!fieldError}
          onChange={(e) =>
            update(
              key,
              Number.isNaN(e.target.valueAsNumber)
                ? null
                : e.target.valueAsNumber,
            )
          }
        />
        {submitted && fieldError && (
          <span role="alert" className="alert">
            {fieldError.message}
          </span>
        )}
      </label>
    );
  };

  return (
    <Popup
      title={title}
      onClose={onClose}
      actions={
        <>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="task-form"
            className="btn"
            disabled={pending || busy}
          >
            {pending ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      <form
        id="task-form"
        noValidate
        onSubmit={handleSubmit}
        onInput={() => setNativeError(null)}
      >
        <label className="field">
          <span className="field__label">Name</span>
          <input
            className="field__input"
            required
            value={fields.task_name}
            onChange={(e) => update("task_name", e.target.value)}
            aria-invalid={submitted && !!nameError}
          />
          {submitted && nameError && (
            <span role="alert" className="alert">
              {nameError.message}
            </span>
          )}
        </label>
        <label className="field">
          <span className="field__label">Description</span>
          <textarea
            className="field__input"
            required
            value={fields.description}
            onChange={(e) => update("description", e.target.value)}
            aria-invalid={submitted && !!descriptionError}
          />
          {submitted && descriptionError && (
            <span role="alert" className="alert">
              {descriptionError.message}
            </span>
          )}
        </label>
        <div className="field-row">
          {numberField("cost", "Cost", 0)}
          {numberField("value", "Value", 0)}
          {numberField("steps", "Steps", 1)}
        </div>

        <div className="field">
          <span className="field__label">Predecessors</span>
          {predecessorsOptional && (
            <label>
              <input
                type="checkbox"
                checked={changePredecessors}
                onChange={(e) => setChangePredecessors(e.target.checked)}
              />{" "}
              Change the predecessors
            </label>
          )}
          {changePredecessors &&
            (candidates.length === 0 ? (
              <span className="muted">No earlier tasks to depend on.</span>
            ) : (
              <div className="checklist">
                {candidates.map((task) => (
                  <label key={task.task_id}>
                    <input
                      type="checkbox"
                      checked={predecessorIds.includes(task.task_id)}
                      onChange={() => togglePredecessor(task.task_id)}
                    />
                    #{task.position} {task.task_name}
                  </label>
                ))}
              </div>
            ))}
        </div>

        {error && (
          <p role="alert" className="alert">
            {error}
          </p>
        )}
        {nativeError && (
          <p role="alert" className="alert">
            {nativeError.message}
          </p>
        )}
      </form>
    </Popup>
  );
}

type CreateTaskFormProps = {
  onClose: () => void;
};

export function CreateTaskForm({ onClose }: CreateTaskFormProps) {
  const projectId = useRequiredProjectId();
  const tasks = useProjectTasks(projectId).data ?? [];
  const create = useCreateTask();

  return (
    <TaskFieldsForm
      title="New task"
      initial={emptyFields}
      candidates={tasks}
      initialPredecessorIds={[]}
      predecessorsOptional={false}
      pending={create.isPending}
      error={create.error ? errorMessage(create.error) : null}
      onClose={onClose}
      onSubmit={(fields, predecessorIds) =>
        create.mutate(
          {
            ...fields,
            project: projectId,
            predecessor_ids: predecessorIds,
          },
          { onSuccess: onClose },
        )
      }
    />
  );
}

type EditTaskFormProps = {
  taskId: string;
  onClose: () => void;
};

export function EditTaskForm({ taskId, onClose }: EditTaskFormProps) {
  const projectId = useRequiredProjectId();
  const tasks = useProjectTasks(projectId).data ?? [];
  // Load the latest copy of the task rather than trusting the board snapshot
  const task = useTask(taskId);
  const edit = useEditTask(projectId);

  if (!task.data) {
    return (
      <Popup title="Edit task" onClose={onClose}>
        {task.isError ? (
          <p role="alert" className="alert">
            {errorMessage(task.error)}
          </p>
        ) : (
          <p className="muted">Loading…</p>
        )}
      </Popup>
    );
  }

  const current = task.data;
  const initial: TaskFields = {
    task_name: current.task_name,
    description: current.description,
    cost: current.cost,
    value: current.value,
    steps: current.steps,
  };
  const currentPredecessorIds = (
    tasks.find((t) => t.task_id === taskId)?.predecessor_ids ?? []
  ).map((p) => p.predecessor_id);

  return (
    <TaskFieldsForm
      title={`Edit "${current.task_name}"`}
      initial={initial}
      candidates={tasks.filter((t) => t.position < current.position)}
      initialPredecessorIds={currentPredecessorIds}
      predecessorsOptional
      pending={edit.isPending}
      error={edit.error ? errorMessage(edit.error) : null}
      onClose={onClose}
      onSubmit={(fields, predecessorIds) => {
        const changes: EditTaskInput = {};
        for (const key of Object.keys(fields) as (keyof TaskFields)[]) {
          if (fields[key] !== initial[key])
            Object.assign(changes, { [key]: fields[key] });
        }
        const predecessorsChanged =
          predecessorIds !== undefined &&
          (predecessorIds.length !== currentPredecessorIds.length ||
            predecessorIds.some((id) => !currentPredecessorIds.includes(id)));
        if (predecessorsChanged) changes.predecessor_ids = predecessorIds;
        if (Object.keys(changes).length === 0) return onClose();
        edit.mutate({ taskId, changes }, { onSuccess: onClose });
      }}
    />
  );
}
