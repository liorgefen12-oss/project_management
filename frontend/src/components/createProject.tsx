import { errorMessage } from "../API/apiErrorClass";
import { useCreateProject } from "../API/hooks/allHooks";
import { useSignIntoProjectHandler } from "../handlers/allHandlers";
import { useSessionStore } from "../store/useSessionStore";
import ProjectForm, { type ProjectFormValues } from "./projectForm";

const emptyProject: ProjectFormValues = {
  name: "",
  description: "",
  budget: 0,
  goals: { cost: null, steps: null },
};

export default function CreateProject() {
  const onEnter = useSignIntoProjectHandler();
  const busy = useSessionStore((s) => s.busy);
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
        disabled={busy}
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
