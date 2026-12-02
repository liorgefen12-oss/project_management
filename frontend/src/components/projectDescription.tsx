import type { Project, ProjectCompletion } from "../API/types";
import { getProjectGoals } from "../handlers/handleSetProjectGoals";

type ProjectDescriptionProps = {
  project: Project;
  steps: number;
  spent: number;
  taskCount: number;
  executedCount: number;
  onEdit: () => void;
  completion?: ProjectCompletion;
  completionLoading?: boolean;
  onComplete?: () => void;
  completing?: boolean;
};

export default function ProjectDescription({
  project,
  steps,
  spent,
  taskCount,
  executedCount,
  onEdit,
  completion,
  completionLoading = false,
  onComplete,
  completing = false,
}: ProjectDescriptionProps) {
  const completed = completion?.completed ?? project.completed;
  const goals = getProjectGoals(project.goals);

  return (
    <section
      className={completed ? "panel project-summary--done" : "panel"}
      aria-label="Project description"
    >
      <div className="project-summary__head">
        <h2 className="project-summary__name">{project.name}</h2>
        {completion && (
          <span
            className={`project-summary__status${completed ? " project-summary__status--done" : ""}`}
          >
            {completed ? "Completed" : "In progress"}
          </span>
        )}
        {!completed && onComplete && (
          <button
            type="button"
            className="btn"
            onClick={onComplete}
            disabled={
              completing || completionLoading || !completion?.can_complete
            }
            title={
              completion?.can_complete
                ? "Mark this project as completed"
                : "Execute all project tasks before completing it"
            }
          >
            {completing ? "Completing…" : "Mark as completed"}
          </button>
        )}
        <button
          type="button"
          className="btn btn--secondary project-summary__edit"
          onClick={onEdit}
          disabled={completed}
        >
          Edit project
        </button>
      </div>
      <p className="project-summary__description">{project.description}</p>
      {goals && (goals.steps !== null || goals.cost !== null) && (
        <p className="project-summary__goals">
          Goal - complete the project
          {goals.steps !== null && ` in under ${goals.steps} steps`}
          {goals.steps !== null && goals.cost !== null && " and"}
          {goals.cost !== null && ` with under ${goals.cost}$ spent`}.
        </p>
      )}
      <p className="project-summary__goals">
        goals met?{" "}
        {completionLoading
          ? "Checking..."
          : !completion
            ? "Completion status unavailable"
            : !completed
              ? "project isn't completed yet"
              : project.goals_met === null
                ? "not set"
                : project.goals_met
                  ? "Yes"
                  : "No"}
      </p>

      <dl className="project-summary__stats">
        <div className="project-summary__stat">
          <dt>Spent</dt>
          <dd>{spent} $</dd>
        </div>
        <div className="project-summary__stat">
          <dt>Budget (remaining)</dt>
          <dd>{project.budget} $</dd>
        </div>

        <div className="project-summary__stat">
          <dt>Value</dt>
          <dd>{project.value} ✩</dd>
        </div>
        <div className="project-summary__stat">
          <dt>Steps</dt>
          <dd> {steps} 🚶︎</dd>
        </div>
        <div className="project-summary__stat">
          <dt>Executed</dt>
          <dd>
            {executedCount}/{taskCount} ⚒
          </dd>
        </div>
      </dl>
    </section>
  );
}
