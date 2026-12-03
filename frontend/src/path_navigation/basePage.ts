import {
  useEffect,
  useRef,
  //useRef counts how many renders/re-renders happened in the page
  // returns an Object called current.
} from "react";
import { useLocation, useMatch, useNavigationType } from "react-router";
import { useGlobalStore } from "../store/useGlobalStore";
// Seed /login below a directly opened app page. Browsers can still navigate
// outside the app; synthetic history entries cannot guarantee otherwise.

/** This page's position in the app's history; React Router stores it as `idx` (0 = the first page). */
export function historyIndex(): number {
  return window.history.state?.idx ?? 0;
}

/** Puts /login under the current page (which must be at position 0), keeping the current url. */
export function addLoginBase() {
  const state = window.history.state ?? {};
  const { pathname, search, hash } = window.location;
  window.history.replaceState(
    { usr: null, key: "login", idx: 0 },
    "",
    "/login",
  );
  window.history.pushState({ ...state, idx: 1 }, "", pathname + search + hash);
}

/** Back (or Forward) onto /login while logged in logs the user out. */
export function useLogoutOnBackToLogin(
  logOut: (projectId: string | null) => Promise<unknown>,
) {
  const user = useGlobalStore((state) => state.user);
  const onLoginPage = useMatch("/login");
  const projectMatch = useMatch("/projects/:projectId?/:projectName?");
  const navigationType = useNavigationType();
  const location = useLocation();
  const previousKeyRef = useRef(location.key);
  const projectIdRef = useRef<string | null>(null);
  const logOutRef = useRef(logOut);
  const loggingOut =
    !!user &&
    !!onLoginPage &&
    navigationType === "POP" &&
    previousKeyRef.current !== location.key;

  useEffect(() => {
    previousKeyRef.current = location.key;
    if (projectMatch) {
      projectIdRef.current = projectMatch.params.projectId ?? null;
    }
    logOutRef.current = logOut;
  });

  useEffect(() => {
    if (!loggingOut) return;
    useGlobalStore.getState().clearUser();
    logOutRef
      .current(projectIdRef.current)
      .catch((err) => console.error("Could not log out:", err));
  }, [loggingOut]);

  return loggingOut;
}
