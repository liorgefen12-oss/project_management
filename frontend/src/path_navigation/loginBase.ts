import { useEffect, useRef } from "react";
import { useGlobalStore } from "../store/useGlobalStore";

// /login is the bottom ("base") page of the app's browser history, so Back from any
// page ends on the login page instead of leaving the app (e.g. to about:blank).

/** This page's position in the app's history; React Router stores it as `idx` (0 = the first page). */
export function historyIndex(): number {
  return window.history.state?.idx ?? 0;
}

/** Puts /login under the current page (which must be at position 0), keeping the current url. */
export function addLoginBase() {
  const state = window.history.state ?? {};
  const { pathname, search, hash } = window.location;
  window.history.replaceState({ usr: null, key: "login", idx: 0 }, "", "/login");
  window.history.pushState({ ...state, idx: 1 }, "", pathname + search + hash);
}

/** Back (or Forward) onto /login while logged in logs the user out. */
export function useLogoutOnBackToLogin(logOut: () => Promise<unknown>) {
  const logOutRef = useRef(logOut);
  useEffect(() => {
    logOutRef.current = logOut; // the latest version (it knows the open project)
  });

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname !== "/login") return;
      // Clear the user now, so the login page shows instead of redirecting back to /projects
      useGlobalStore.getState().clearUser();
      logOutRef.current().catch((err) => console.error("Could not log out:", err));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
}
