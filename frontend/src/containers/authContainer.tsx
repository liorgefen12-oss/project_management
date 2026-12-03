import { useEffect, useLayoutEffect } from "react";
import { Navigate, Outlet, useMatch, useNavigate } from "react-router";
import {
  useCurrentUser,
  useLogout,
  useSignOutOfProject,
} from "../API/hooks/allHooks";
import {
  addLoginBase,
  historyIndex,
  useLogoutOnBackToLogin,
} from "../path_navigation/basePage";
import { useGlobalStore } from "../store/useGlobalStore";

// Who is using the app: still checking the cookie, logged out, or logged in.
// Sends logged-out users to /login and logged-in users away from it.
// Seed /login at the start of the app's history (see path_navigation/basePage.ts).
export default function AuthContainer() {
  const { isPending } = useCurrentUser();
  const user = useGlobalStore((state) => state.user);
  const onLoginPage = useMatch("/login");
  const navigate = useNavigate();
  const signOut = useSignOutOfProject();
  const logout = useLogout();
  const loggingOut = useLogoutOnBackToLogin(async (projectId) => {
    if (projectId) {
      await signOut.mutateAsync(projectId).catch((err) =>
        console.error("Could not sign out of project:", err),
      );
    }
    await logout.mutateAsync();
  });
  const index = historyIndex();
  // the page at position 0 is /login, so a logged-out user goes back to it instead of adding another /login
  const backToLogin = !isPending && !user && !onLoginPage && index > 0;

  useLayoutEffect(() => {
    // opened straight on an app page (new tab, link): put /login under it
    if (!isPending && user && !onLoginPage && historyIndex() === 0)
      addLoginBase();
  });

  useEffect(() => {
    const keepLoginInHistory = () => {
      if (window.location.pathname === "/login" && historyIndex() === 0) {
        navigate("/login");
      }
    };

    // Keep an extra login entry for ordinary Back navigation.
    if (!isPending && !user && onLoginPage && historyIndex() === 0) {
      navigate("/login");
    }

    window.addEventListener("popstate", keepLoginInHistory);
    return () => window.removeEventListener("popstate", keepLoginInHistory);
  }, [isPending, user, onLoginPage, navigate]);

  useEffect(() => {
    if (backToLogin) navigate(-index);
  }, [backToLogin, index, navigate]);

  if (isPending || backToLogin || loggingOut)
    return <p className="center-page muted">Loading...</p>;

  // push (not replace), so /login stays below the app as the base page
  if (user && onLoginPage) return <Navigate to="/projects" />;
  if (!user && !onLoginPage) return <Navigate to="/login" replace />;

  return <Outlet />; // the page matching the url
}
