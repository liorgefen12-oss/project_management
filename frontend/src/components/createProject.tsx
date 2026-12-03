import { useState, type FormEvent } from "react";
import { errorMessage } from "../API/apiErrorClass";
import { useCreateProject } from "../API/hooks/allHooks";
import { useSignIntoProjectHandler } from "../handlers/allHandlers";
import { useSessionStore } from "../store/useSessionStore";
import ProjectGoalsFields from "./projectGoalsFields";
import { goalsFromInputs } from "../handlers/handleSetProjectGoals";

export default function CreateProject() {
  const onEnter = useSignIntoProjectHandler();
  const busy = useSessionStore((s) => s.busy);
  const create = useCreateProject();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState(0);
  const [costGoal, setCostGoal] = useState("");
  const [stepsGoal, setStepsGoal] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const goals = goalsFromInputs(costGoal, stepsGoal) ?? undefined;
    create.mutate(
      { name, description, budget, goals },
      { onSuccess: (project) => onEnter(project.project_id) },
    );
  }

  return (
    <section
      className="panel project-entry__create"
      aria-label="Create a project"
    >
      <h2 className="panel__title">Create a new project</h2>
      <form noValidate onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Name (required)</span>
          <input
            className="field__input"
            placeholder="e.g. A community reading corner"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Description (required)</span>
          <textarea
            className="field__input"
            rows={3}
            placeholder="What would you like this project to achieve?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="project-entry__goals">
          <ProjectGoalsFields
            costGoal={costGoal}
            stepsGoal={stepsGoal}
            onCostGoalChange={setCostGoal}
            onStepsGoalChange={setStepsGoal}
          />
        </div>
        <label className="field">
          <span className="field__label">Budget</span>
          <input
            className="field__input"
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.valueAsNumber)}
          />
        </label>
        {create.error && (
          <p role="alert" className="alert">
            {errorMessage(create.error)}
          </p>
        )}
        <button
          type="submit"
          className="btn btn--block"
          disabled={busy || create.isPending}
        >
          {create.isPending ? "Creating…" : "Create and open"}
        </button>
      </form>
    </section>
  );
}
