import { useState, type SubmitEvent } from "react";
import type { ProjectGoals } from "../API/types";
import { goalsFromInputs } from "../handlers/handleSetProjectGoals";
import {
  constraintError,
  integerError,
  MAX_INTEGER,
  optionalIntegerError,
  textError,
} from "../handlers/validateFormFields";
import type { ValidationError } from "../API/ErrorClasses";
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
  initial: Omit<ProjectFormValues, "budget"> & { budget: number | null };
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
  const [submitted, setSubmitted] = useState(false);
  const [nativeError, setNativeError] = useState<ValidationError | null>(null);
  const [costGoal, setCostGoal] = useState(
    initial.goals.cost == null ? "" : String(initial.goals.cost),
  );
  const [stepsGoal, setStepsGoal] = useState(
    initial.goals.steps == null ? "" : String(initial.goals.steps),
  );
  const nameError = textError(name, "Project name", 50);
  const descriptionError = textError(description, "Project description", 250);
  const budgetError = integerError(budget, "Budget", 0);
  const costGoalError = optionalIntegerError(costGoal, "Cost goal");
  const stepsGoalError = optionalIntegerError(stepsGoal, "Steps goal");
  const cannotSubmit = pending || disabled;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cannotSubmit) return;
    setSubmitted(true);
    if (
      nameError ||
      descriptionError ||
      budgetError ||
      costGoalError ||
      stepsGoalError ||
      budget === null
    )
      return;
    const invalid = constraintError(event.currentTarget);
    setNativeError(invalid);
    if (invalid) return;
    onSubmit({
      name,
      description,
      budget,
      goals: goalsFromInputs(costGoal, stepsGoal),
    });
  }

  const submitButton = (
    <button type="submit" className="btn btn--block" disabled={cannotSubmit}>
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
    <form
      className="project-form"
      noValidate
      onSubmit={handleSubmit}
      onInput={() => setNativeError(null)}
    >
      <label className="field">
        <span className="field__label">Name (required)</span>
        <input
          className="field__input"
          required
          placeholder="e.g. A community reading corner"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={submitted && !!nameError}
        />
        {submitted && nameError && (
          <span role="alert" className="alert">
            {nameError.message}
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
          aria-invalid={submitted && !!descriptionError}
        />
        {submitted && descriptionError && (
          <span role="alert" className="alert">
            {descriptionError.message}
          </span>
        )}
      </label>
      <div className="project-form__goals">
        <ProjectGoalsFields
          costGoal={costGoal}
          stepsGoal={stepsGoal}
          onCostGoalChange={setCostGoal}
          onStepsGoalChange={setStepsGoal}
          costError={submitted ? costGoalError : null}
          stepsError={submitted ? stepsGoalError : null}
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
          max={MAX_INTEGER}
          step={1}
          required
          value={budget ?? ""}
          aria-invalid={submitted && !!budgetError}
          onChange={(e) =>
            setBudget(
              Number.isNaN(e.target.valueAsNumber)
                ? null
                : e.target.valueAsNumber,
            )
          }
        />
        {submitted && budgetError && (
          <span role="alert" className="alert">
            {budgetError.message}
          </span>
        )}
      </label>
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
