import { useEffect } from "react";
import { Navigate, Outlet, useMatch, useNavigate } from "react-router";
import {
  useCurrentUser,
  useLogout,
  useSignOutOfProject,
} from "../API/hooks/index";
import {
  addLoginBase,
  useLogoutOnBackToLogin,
} from "../path_navigation/basePage";
import { useGlobalStore } from "../stores/useGlobalStore";

export function historyIndex(): number {
  return window.history.state?.idx ?? 0;
}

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
      await signOut
        .mutateAsync(projectId)
        .catch((err) => console.error("Could not sign out of project:", err));
    }
    await logout.mutateAsync();
  });
  const index = historyIndex();
  // the page at position 0 is /login, so a logged-out user goes back to it instead of adding another /login
  const backToLogin = !isPending && !user && !onLoginPage && index > 0;

  useEffect(() => {
    //seed "/login" under a directly opened page
    if (
      !isPending &&
      user && //a user is logged
      !onLoginPage && //not on login page
      historyIndex() === 0
    )
      addLoginBase();
  }, [isPending, user, onLoginPage]);

  useEffect(() => {
    //keep an extra /login entry
    if (
      !isPending &&
      !user && //a user isnt logged
      onLoginPage && //on login page
      historyIndex() === 0 //the user entered the site directly from these page
    ) {
      navigate("/login");
    }

    //for back/forward presses - non direct entries
    const keepLoginInHistory = () => {
      if (window.location.pathname === "/login" && historyIndex() === 0) {
        navigate("/login");
      }
    };

    window.addEventListener(
      "popstate", //popstate - whenever the user presses Back or Forward
      keepLoginInHistory,
    );
    return () =>
      //delete the listener so they wouldnt stack up with each call
      window.removeEventListener("popstate", keepLoginInHistory);
  }, [isPending, user, onLoginPage, navigate]);

  //if user logs out, clean history so "back" wouldnt send them back in without logging
  useEffect(() => {
    if (backToLogin)
      //user is logged out
      navigate(-index); //back to index 0, history is clean so protected info cant be seen without logging in
  }, [backToLogin, index, navigate]);

  if (isPending || backToLogin || loggingOut)
    return <p className="center-page muted">Loading...</p>;

  if (user && onLoginPage) {
    return <Navigate to="/projects" />; // push (not replace), so /login stays below the app as the base page
  } else if (!user && !onLoginPage) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />; // the page matching the url
}
