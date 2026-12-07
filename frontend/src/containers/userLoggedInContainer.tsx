import { useEffect } from "react";
import { useProjects } from "../API/hooks/index";
import UserLoggedInPage from "../pages/userLoggedInPage";
import {
  useOpenProject,
  useProjectId,
  useSyncURL,
} from "../path_navigation/useProjectUrl";
import { useGlobalStore } from "../stores/useGlobalStore";

// Opens once a user is logged in. Only guards the url here:
// the components below read the projects, the open project and the session actions themselves.
export default function UserLoggedInContainer() {
  useSyncURL(); //sync the url address to fit the opened project
  // The open project comes from the url; opening/closing a project changes the url
  const projectId = useProjectId();
  const openProject = useOpenProject();
  const projects = useProjects();

  // The project in the url may not exist (typed by hand, or deleted)
  const projectMissing =
    !!projectId &&
    projects.isSuccess &&
    !projects.isFetching &&
    !projects.data.some((project) => project.project_id === projectId);

  useEffect(() => {
    if (projectMissing) openProject(null, true); // back to the list, replacing the bad url
  }, [projectMissing, openProject]);

  // In-flight writes keep their locks until they settle, even after leaving the page.
  useEffect(() => () => useGlobalStore.getState().setError(undefined), []);

  return <UserLoggedInPage projectId={projectMissing ? null : projectId} />;
}
