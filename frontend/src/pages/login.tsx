import { useState } from "react";
import { errorMessage } from "../API/apiErrorClass";
import { useLogin } from "../API/hooks/allHooks";
import { AppHeader } from "../components";
import { handleLogin } from "../handlers/allHandlers";
import "../styles/input.css";
import "../styles/login.css";

export default function Login() {
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <>
      <AppHeader />
      <main className="center-page">
        <section className="panel">
          <h1 className="popup__title">Welcome back</h1>
          <p className="muted">Log in to view your project board.</p>

          <form
            onSubmit={(event) =>
              handleLogin(event, { email, password, login: login.mutate })
            }
          >
            <label className="field">
              <span className="field__label">Email</span>
              <input
                className="field__input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (login.error) login.reset();
                }}
              />
            </label>

            <label className="field">
              <span className="field__label">Password</span>
              <input
                className="field__input"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (login.error) login.reset();
                }}
              />
            </label>

            <button
              type="submit"
              className="btn btn--block"
              disabled={login.isPending}
            >
              {login.isPending ? "Logging in…" : "Log in"}
            </button>
          </form>
        </section>
        {login.error && (
          <p role="alert" className="alert login-error">
            {errorMessage(login.error)}
          </p>
        )}
      </main>
    </>
  );
}
