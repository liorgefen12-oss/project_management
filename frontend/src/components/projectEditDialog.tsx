import { useState, type FormEvent } from "react";
import { errorMessage } from "../API/apiErrorClass";
import { useEditProject } from "../API/hooks/allHooks";
import type { EditProjectInput, Project } from "../API/types";
import {
  getProjectGoals,
  goalsFromInputs,
} from "../handlers/handleSetProjectGoals";
import Popup from "./popup";
import ProjectGoalsFields from "./projectGoalsFields";
import "../styles/input.css";

type ProjectEditDialogProps = {
  project: Project;
  onClose: () => void;
};

export default function ProjectEditDialog({
  project,
  onClose,
}: ProjectEditDialogProps) {
  const edit = useEditProject();
  const initialGoals = getProjectGoals(project.goals);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [budget, setBudget] = useState(project.budget);
  const [costGoal, setCostGoal] = useState(
    initialGoals?.cost == null ? "" : String(initialGoals.cost),
  );
  const [stepsGoal, setStepsGoal] = useState(
    initialGoals?.steps == null ? "" : String(initialGoals.steps),
  );
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );
  const nameTooLong = name.trim().length > 50;
  const descriptionTooLong = description.length > 250;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setValidationMessage("Project name is required.");
      return;
    }
    if (!description.trim()) {
      setValidationMessage("Project description is required.");
      return;
    }
    if (!Number.isInteger(budget) || budget < 0) {
      setValidationMessage("Budget must be a whole number of zero or more.");
      return;
    }
    setValidationMessage(null);
    // Only send what changed
    const changes: EditProjectInput = {};
    if (name !== project.name) changes.name = name;
    if (description !== project.description) changes.description = description;
    if (budget !== project.budget) changes.budget = budget;
    const goals = goalsFromInputs(costGoal, stepsGoal);
    const goalsChanged =
      goals.cost !== (initialGoals?.cost ?? null) ||
      goals.steps !== (initialGoals?.steps ?? null);
    if (goalsChanged) changes.goals = goals;

    if (Object.keys(changes).length === 0) return onClose();
    edit.mutate(
      { projectId: project.project_id, changes },
      { onSuccess: onClose },
    );
  }

  return (
    <Popup
      title={`Edit "${project.name}"`}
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
            form="project-form"
            className="btn"
            disabled={edit.isPending || nameTooLong || descriptionTooLong}
          >
            {edit.isPending ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      <form id="project-form" noValidate onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Name (required)</span>
          <input
            className="field__input"
            required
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
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {descriptionTooLong && (
            <span role="alert" className="alert">
              Project descriptions must be 250 characters or fewer.
            </span>
          )}
        </label>
        <ProjectGoalsFields
          costGoal={costGoal}
          stepsGoal={stepsGoal}
          onCostGoalChange={setCostGoal}
          onStepsGoalChange={setStepsGoal}
        />
        <label className="field">
          <span className="field__label">Remaining budget</span>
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
        {edit.error && (
          <p role="alert" className="alert">
            {errorMessage(edit.error)}
          </p>
        )}
      </form>
      {validationMessage && (
        <Popup
          title="Check the project details"
          onClose={() => setValidationMessage(null)}
        >
          <p role="alert">{validationMessage}</p>
        </Popup>
      )}
    </Popup>
  );
}
