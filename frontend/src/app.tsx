import { Navigate, Route, Routes } from "react-router";
import AuthContainer from "./containers/authContainer";
import UserLoggedInContainer from "./containers/userLoggedInContainer";
import Login from "./pages/login";

// url -> page:
//   /login                               login form
//   /projects                            choose or create a project
//   /projects/:projectId/:projectName    that project's board (name is added automatically)
export default function App() {
  return (
    <Routes>
      <Route element={<AuthContainer />}>
        <Route path="/login" element={<Login />} />
        {/* one route for all project urls ("?" = optional), so switching projects keeps the container mounted */}
        <Route
          path="/projects/:projectId?/:projectName?"
          element={<UserLoggedInContainer />}
        />
      </Route>
      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  );
}
