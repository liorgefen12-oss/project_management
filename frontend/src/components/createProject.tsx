import { errorMessage } from "../ErrorClasses";
import { useCreateProject } from "../API/hooks/index";
import { useSignIntoProjectHandler } from "../handlers/index";
import ProjectForm from "./projectForm";

const emptyProject = {
  name: "",
  description: "",
  budget: null,
  goals: { cost: null, steps: null },
};

export default function CreateProject() {
  const { signIntoProject: onEnter, isOpening } = useSignIntoProjectHandler();
  const create = useCreateProject();

  return (
    <section
      className="panel project-entry__create"
      aria-label="Create a project"
    >
      <h2 className="panel__title">Create a new project</h2>
      <ProjectForm
        mode="create"
        initial={emptyProject}
        pending={create.isPending}
        disabled={isOpening}
        error={create.error ? errorMessage(create.error) : null}
        onSubmit={(values) =>
          create.mutate(values, {
            onSuccess: (project) => onEnter(project.project_id),
          })
        }
      />
    </section>
  );
}
