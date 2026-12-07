import { errorMessage } from "../ErrorClasses";
import { useEditProject } from "../API/hooks/index";
import type { EditProjectInput, Project } from "../API/types";
import { getProjectGoals } from "../handlers/handleSetProjectGoals";
import ProjectForm, { type ProjectFormValues } from "./projectForm";
import { useGlobalStore } from "../store/useGlobalStore";

type ProjectEditDialogProps = {
  project: Project;
  onClose: () => void;
};

export default function ProjectEditDialog({
  project,
  onClose,
}: ProjectEditDialogProps) {
  const edit = useEditProject();
  const busy = useGlobalStore((s) => s.busy.includes(project.project_id));
  const initialGoals = getProjectGoals(project.goals);
  const initial: ProjectFormValues = {
    name: project.name,
    description: project.description,
    budget: project.budget,
    goals: initialGoals ?? { cost: null, steps: null },
  };

  function handleSubmit(values: ProjectFormValues) {
    const changes: EditProjectInput = {};
    if (values.name !== project.name) changes.name = values.name;
    if (values.description !== project.description)
      changes.description = values.description;
    if (values.budget !== project.budget) changes.budget = values.budget;
    if (
      values.goals.cost !== (initialGoals?.cost ?? null) ||
      values.goals.steps !== (initialGoals?.steps ?? null)
    ) {
      changes.goals = values.goals;
    }

    if (Object.keys(changes).length === 0) return onClose();
    edit.mutate(
      { projectId: project.project_id, changes },
      { onSuccess: onClose },
    );
  }

  return (
    <ProjectForm
      mode="edit"
      title={`Edit "${project.name}"`}
      onClose={onClose}
      initial={initial}
      pending={edit.isPending}
      disabled={busy}
      error={edit.error ? errorMessage(edit.error) : null}
      onSubmit={handleSubmit}
    />
  );
}
