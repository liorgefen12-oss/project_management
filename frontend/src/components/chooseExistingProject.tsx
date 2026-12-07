import { useState, type SubmitEvent } from "react";
import { useProjects } from "../API/hooks/index";
import { useSignIntoProjectHandler } from "../handlers/index";
import ProjectDropdown from "./projectDropdown";

export default function ChooseExistingProject() {
  const projects = useProjects().data ?? [];
  const { signIntoProject: onEnter, isOpening } = useSignIntoProjectHandler();
  const [selectedId, setSelectedId] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedId) onEnter(selectedId);
  }

  return (
    <section
      className="panel project-entry__welcome"
      aria-label="Choose a project"
    >
      <div className="project-entry__selection">
        <h2 className="panel__title">Sign into a project</h2>
        {projects.length === 0 ? (
          <p className="project-entry__empty">
            Your library is waiting for its first project. Create one to get
            started.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <ProjectDropdown
              projects={projects}
              value={selectedId}
              onChange={setSelectedId}
              variant="large"
              disabled={isOpening}
            />
            <button
              type="submit"
              className="btn btn--block"
              disabled={!selectedId || isOpening}
            >
              {isOpening ? "Opening…" : "Open project"}
            </button>
          </form>
        )}
      </div>
      <img
        className="project-entry__illustration"
        src="/pictures/book-stack.jpg"
        alt="An illustrated stack of colorful books"
        width={554}
        height={554}
      />
    </section>
  );
}
