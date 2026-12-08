import { useState } from "react";
import {
  useProject,
  useProjectCompletion,
  useProjectProperties,
} from "../API/hooks/index";
import {
  useCompleteProjectHandler,
  getProjectGoals,
  describeGoals,
  getGoalsMetStatus,
} from "../handlers/index";
import { useRequiredProjectId } from "../path_navigation/useProjectUrl";
import ProjectEditDialog from "./projectEditDialog";
import { useGlobalStore } from "../stores/useGlobalStore";

export default function ProjectDescription() {
  const projectId = useRequiredProjectId();
  const inProgress = useGlobalStore((s) => s.inProgress.includes(projectId));
  const project = useProject(projectId).data;
  const properties = useProjectProperties(projectId).data;
  const completionQuery = useProjectCompletion(projectId);
  const completion = completionQuery.data;
  const completionLoading = completionQuery.isPending;
  const { completeProject, isCompleting: completing } =
    useCompleteProjectHandler();
  const [editing, setEditing] = useState(false);

  if (!project || !properties) return null;

  const completed = completion?.completed ?? project.completed;
  const goalsText = describeGoals(getProjectGoals(project.goals));
  const goalsMetStatus = getGoalsMetStatus({
    loading: completionLoading,
    completionAvailable: completion !== undefined,
    completed,
    goalsMet: project.goals_met,
  });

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
        {!completed && (
          <button
            type="button"
            className="btn"
            onClick={completeProject}
            disabled={
              completing ||
              inProgress ||
              completionLoading ||
              !completion?.can_complete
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
          onClick={() => setEditing(true)}
          disabled={completed}
        >
          Edit project
        </button>
      </div>
      <p className="project-summary__description">{project.description}</p>
      {goalsText && <p className="project-summary__goals">{goalsText}</p>}
      <p className="project-summary__goals">goals met? {goalsMetStatus}</p>

      <dl className="project-summary__stats">
        <div className="project-summary__stat">
          <dt>Spent</dt>
          <dd>{properties.spent} $</dd>
        </div>
        <div className="project-summary__stat">
          <dt>Budget (remaining)</dt>
          <dd>{properties.remaining_budget} $</dd>
        </div>

        <div className="project-summary__stat">
          <dt>Value</dt>
          <dd>{project.value} ✩</dd>
        </div>
        <div className="project-summary__stat">
          <dt>Steps</dt>
          <dd> {properties.steps} 🚶︎</dd>
        </div>
        <div className="project-summary__stat">
          <dt>Executed</dt>
          <dd>
            {properties.executed_count}/{properties.task_count} ⚒
          </dd>
        </div>
      </dl>
      {editing && (
        <ProjectEditDialog
          project={project}
          onClose={() => setEditing(false)}
        />
      )}
    </section>
  );
}
