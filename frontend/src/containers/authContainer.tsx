import { Navigate, Outlet, useMatch } from "react-router";
import { useCurrentUser } from "../API/hooks/allHooks";
import { useGlobalStore } from "../store/useGlobalStore";

// Who is using the app: still checking the cookie, logged out, or logged in.
// Sends logged-out users to /login and logged-in users away from it.
export default function AuthContainer() {
  const { isPending } = useCurrentUser();
  const user = useGlobalStore((state) => state.user);
  const onLoginPage = useMatch("/login");

  if (isPending) return <p className="center-page muted">Loading...</p>;

  if (user && onLoginPage) return <Navigate to="/projects" replace />;
  else if (!user && !onLoginPage) return <Navigate to="/login" replace />;
  else if (user && onLoginPage) return <Navigate to="/projects" replace />;

  return <Outlet />; // the page matching the url
}
