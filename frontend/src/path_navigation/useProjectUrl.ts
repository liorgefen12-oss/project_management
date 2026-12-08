import { useCallback, useEffect } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
  useNavigationType,
} from "react-router";
import { useProjectNameById } from "../API/hooks/index";

import { projectPath, slugify } from "./slugify";
import { historyIndex } from "./basePage";

// Everything about the open project that lives in the page url:
//   /projects                        no project open
//   /projects/:projectId/:projectName  a project's board (the name part is just for reading)
// Any component under the /projects route can read it, so it isn't passed down as a prop.
// History is kept as [/login, /projects, board], so Back goes board -> project selection -> login.

/** The id of the open project, or null when no project is open. */
export function useProjectId(): string | null {
  return useParams().projectId ?? null;
}

/** For components that only appear on a project's board, where a project is always open. */
export function useRequiredProjectId(): string {
  const projectId = useProjectId();
  if (!projectId)
    throw new Error("No project is open (missing :projectId in the url)");
  return projectId;
}

/** Open a project (or none, with null) by changing the url. */
export function useOpenProject() {
  const navigate = useNavigate();
  const currentProjectId = useProjectId();
  // useCallback keeps the same function between renders, so effects that use it don't rerun.
  const openProject = useCallback(
    (projectId: string | null) => {
      if (projectId) {
        // Switching between boards replaces the board, so Back still leads to project selection
        navigate(`/projects/${projectId}`, { replace: currentProjectId !== null });
      } else if (currentProjectId && historyIndex() > 1) {
        navigate(-1); // the project selection page is right below the board
      } else {
        navigate("/projects", { replace: true });
      }
    },
    [navigate, currentProjectId],
  );
  return openProject;
}

/** make sure thr url fits the current location  */
export function useSyncURL() {
  const navType = useNavigationType(); // "PUSH"/"REPLACE"/"POP"
  //pop - user pressed back or forward
  const location = useLocation();
  const navigate = useNavigate();
  const projectNameURL = useParams().projectName ?? "";
  const projectId = useProjectId();

  const { data: projectNameDB } = useProjectNameById(projectId ?? undefined); // undefined until loaded

  useEffect(() => {
    if (navType !== "POP") return; //not a Back/Forward press (or the first page load)
    if (projectId && historyIndex() > 1) {
      // Forward onto an old board: opening a board needs a sign-in, so return to project selection
      navigate(-1);
    } else {
      navigate("/projects", { replace: true });
    }
  }, [location]);

  // Once the name has loaded, add it to the url, or correct it after a rename.
  useEffect(() => {
    if (!projectId || !projectNameDB) return;
    if (projectNameURL !== slugify(projectNameDB)) {
      //if current url name is different
      //replace it with the right version
      navigate(projectPath(projectId, projectNameDB), { replace: true });
    }
  }, [projectId, projectNameURL, projectNameDB, navigate]);
}
