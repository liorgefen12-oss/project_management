import { useState, type FormEvent } from "react";
import type { ProjectGoals } from "../API/types";
import { goalsFromInputs } from "../handlers/handleSetProjectGoals";
import Popup from "./popup";
import ProjectGoalsFields from "./projectGoalsFields";
import "../styles/input.css";
import "../styles/projectForm.css";

export type ProjectFormValues = {
  name: string;
  description: string;
  budget: number;
  goals: ProjectGoals;
};

type ProjectFormProps = {
  initial: ProjectFormValues;
  pending: boolean;
  disabled?: boolean;
  error: string | null;
  onSubmit: (values: ProjectFormValues) => void;
} & ({ mode: "create" } | { mode: "edit"; title: string; onClose: () => void });

export default function ProjectForm(props: ProjectFormProps) {
  const { initial, pending, disabled, error, onSubmit } = props;
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [budget, setBudget] = useState(initial.budget);
  const [costGoal, setCostGoal] = useState(
    initial.goals.cost == null ? "" : String(initial.goals.cost),
  );
  const [stepsGoal, setStepsGoal] = useState(
    initial.goals.steps == null ? "" : String(initial.goals.steps),
  );
  const nameTooLong = name.trim().length > 50;
  const descriptionTooLong = description.length > 250;
  const cannotSubmit = pending || disabled || nameTooLong || descriptionTooLong;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cannotSubmit) return;
    onSubmit({
      name,
      description,
      budget,
      goals: goalsFromInputs(costGoal, stepsGoal),
    });
  }

  const submitButton = (
    <button
      type="submit"
      className="btn btn--block"
      disabled={cannotSubmit}
    >
      {props.mode === "create"
        ? pending
          ? "Creating…"
          : "Create and open"
        : pending
          ? "Saving…"
          : "Save"}
    </button>
  );

  const form = (
    <form className="project-form" noValidate onSubmit={handleSubmit}>
      <label className="field">
        <span className="field__label">Name (required)</span>
        <input
          className="field__input"
          required
          placeholder="e.g. A community reading corner"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {nameTooLong && (
          <span role="alert" className="alert">
            Project names must be 50 characters or fewer.
          </span>
        )}
      </label>
      <label className="field">
        <span className="field__label">Description (required)</span>
        <textarea
          className="field__input"
          required
          rows={3}
          placeholder="What would you like this project to achieve?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {descriptionTooLong && (
          <span role="alert" className="alert">
            Project descriptions must be 250 characters or fewer.
          </span>
        )}
      </label>
      <div className="project-form__goals">
        <ProjectGoalsFields
          costGoal={costGoal}
          stepsGoal={stepsGoal}
          onCostGoalChange={setCostGoal}
          onStepsGoalChange={setStepsGoal}
        />
      </div>
      <label className="field">
        <span className="field__label">
          {props.mode === "create" ? "Budget" : "Remaining budget"}
        </span>
        <input
          className="field__input"
          type="number"
          min={0}
          step={1}
          required
          value={budget}
          onChange={(e) => setBudget(e.target.valueAsNumber)}
        />
      </label>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      {submitButton}
    </form>
  );

  if (props.mode === "create") return form;

  return (
    <Popup
      title={props.title}
      onClose={props.onClose}
      actions={
        <button
          type="button"
          className="btn btn--secondary"
          onClick={props.onClose}
        >
          Cancel
        </button>
      }
    >
      {form}
    </Popup>
  );
}
