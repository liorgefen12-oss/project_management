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
export function useProjectUrl() {
  const navType = useNavigationType(); // "PUSH" | "REPLACE" | "POP"
  const location = useLocation();

  useEffect(() => {
    if (navType === "POP")
    //one step back in the stack
    {
      navigate("/projects", { replace: true });
    }
  }, [location]);

  const navigate = useNavigate();
  const params = useParams();
  const projectId = params.projectId ?? null;
  const { data: projectName } = useProjectNameById(projectId ?? undefined); // undefined until loaded

  // Open a project (or none, with null) by changing the url.
  // useCallback keeps the same function between renders, so effects that use it don't rerun.
  const openProject = useCallback(
    (nextId: string | null, replace = false) =>
      navigate(nextId ? `/projects/${nextId}` : "/projects", { replace }),
    [navigate],
  );

  //useCallback(..., [navigate]) makes React keep the same function between renders, instead of creating a new one each time.
  //  containers use it inside a useEffect, so with every call, the function needs to stay the same

  // Once the name has loaded, add it to the url, or correct it after a rename.
  useEffect(() => {
    if (!projectId || !projectName) return;
    if ((params.projectName ?? "") !== slugify(projectName)) {
      navigate(projectPath(projectId, projectName), { replace: true });
    }
  }, [projectId, projectName, params.projectName, navigate]);

  return { projectId, projectName, openProject };
}
