import { useState, type FormEvent } from "react";
import { useProjects } from "../API/hooks/allHooks";
import { useSignIntoProjectHandler } from "../handlers/allHandlers";
import { useSessionStore } from "../store/useSessionStore";
import ProjectDropdown from "./projectDropdown";
import bookStack from "../pictures/book-stack.jpg";

export default function ChooseExistingProject() {
  const projects = useProjects().data ?? [];
  const onEnter = useSignIntoProjectHandler();
  const busy = useSessionStore((s) => s.busy);
  const [selectedId, setSelectedId] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
              disabled={busy}
            />
            <button
              type="submit"
              className="btn btn--block"
              disabled={!selectedId || busy}
            >
              {busy ? "Opening…" : "Open project"}
            </button>
          </form>
        )}
      </div>
      <img
        className="project-entry__illustration"
        src={bookStack}
        alt="An illustrated stack of colorful books"
        width={554}
        height={554}
      />
    </section>
  );
}
