import { useEffect, useLayoutEffect } from "react";
import { Navigate, Outlet, useMatch, useNavigate } from "react-router";
import { useCurrentUser } from "../API/hooks/allHooks";
import { addLoginBase, historyIndex } from "../path_navigation/loginBase";
import { useGlobalStore } from "../store/useGlobalStore";

// Who is using the app: still checking the cookie, logged out, or logged in.
// Sends logged-out users to /login and logged-in users away from it.
// /login is always the first page in the browser history (see path_navigation/loginBase.ts).
export default function AuthContainer() {
  const { isPending } = useCurrentUser();
  const user = useGlobalStore((state) => state.user);
  const onLoginPage = useMatch("/login");
  const navigate = useNavigate();
  const index = historyIndex();
  // the page at position 0 is /login, so a logged-out user goes back to it instead of adding another /login
  const backToLogin = !isPending && !user && !onLoginPage && index > 0;

  useLayoutEffect(() => {
    // opened straight on an app page (new tab, link): put /login under it
    if (!isPending && user && !onLoginPage && historyIndex() === 0) addLoginBase();
  });

  useEffect(() => {
    if (backToLogin) navigate(-index);
  }, [backToLogin, index, navigate]);

  if (isPending || backToLogin) return <p className="center-page muted">Loading...</p>;

  // push (not replace), so /login stays below the app as the base page
  if (user && onLoginPage) return <Navigate to="/projects" />;
  if (!user && !onLoginPage) return <Navigate to="/login" replace />;

  return <Outlet />; // the page matching the url
}
