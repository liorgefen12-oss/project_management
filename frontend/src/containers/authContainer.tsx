import { useCurrentUser } from "../API/hooks/allHooks";
import { useGlobalStore } from "../store/useGlobalStore";
import Login from "../pages/login";
import UserLoggedInContainer from "./userLoggedInContainer";

// Who is using the app: still checking the cookie, logged out, or logged in
export default function AuthContainer() {
  const { isPending } = useCurrentUser();
  const user = useGlobalStore((state) => state.user);

  if (isPending) return <p className="center-page muted">Loading...</p>;
  if (!user) return <Login />;

  return <UserLoggedInContainer key={user.user_id} />;
}
