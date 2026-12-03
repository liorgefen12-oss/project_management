import { useCallback, useEffect } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
  useNavigationType,
} from "react-router";
import { useProjectNameById } from "../API/hooks/allHooks";

import { projectPath, slugify } from "./slugify";

// Everything about the open project that lives in the page url:
//   /projects                        no project open
//   /projects/:projectId/:projectName  a project's board (the name part is just for reading)
// Any component under the /projects route can read it, so it isn't passed down as a prop.

/** The id of the open project, or null when no project is open. */
export function useProjectId(): string | null {
  return useParams().projectId ?? null;
}

/** For components that only appear on a project's board, where a project is always open. */
export function useRequiredProjectId(): string {
  const projectId = useProjectId();
  if (!projectId) throw new Error("No project is open (missing :projectId in the url)");
  return projectId;
}

/** Open a project (or none, with null) by changing the url. */
export function useOpenProject() {
  const navigate = useNavigate();
  // useCallback keeps the same function between renders, so effects that use it don't rerun.
  return useCallback(
    (nextId: string | null, replace = false) =>
      navigate(nextId ? `/projects/${nextId}` : "/projects", { replace }),
    [navigate],
  );
}

/** Keeps the url tidy. Call it once (in the container), not in every component that reads the url. */
export function useProjectUrlSync() {
  const navType = useNavigationType(); // "PUSH" | "REPLACE" | "POP"
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const projectId = params.projectId ?? null;
  const { data: projectName } = useProjectNameById(projectId ?? undefined); // undefined until loaded

  useEffect(() => {
    if (navType === "POP")
    //one step back in the stack
    {
      navigate("/projects", { replace: true });
    }
  }, [location]);

  // Once the name has loaded, add it to the url, or correct it after a rename.
  useEffect(() => {
    if (!projectId || !projectName) return;
    if ((params.projectName ?? "") !== slugify(projectName)) {
      navigate(projectPath(projectId, projectName), { replace: true });
    }
  }, [projectId, projectName, params.projectName, navigate]);
}
