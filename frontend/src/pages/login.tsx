import { useState } from "react";
import { errorMessage } from "../ErrorClasses";
import { useLogin } from "../API/hooks/index";
import { AppHeader } from "../components";
import { handleLogin } from "../handlers/index";
import { validOutlookEmail } from "../handlers/validateFormFields";
import { ValidationError } from "../ErrorClasses";
import "../styles/input.css";
import "../styles/login.css";

export default function Login() {
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] =
    useState<ValidationError | null>(null);

  return (
    <>
      <AppHeader />
      <main className="center-page">
        <section className="panel">
          <h1 className="popup__title">Welcome back</h1>
          <p className="muted">Log in to view your project board.</p>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!validOutlookEmail(email)) {
                setValidationError(
                  new ValidationError("Enter a valid Outlook email address."),
                );
                return;
              } else if (!password) {
                setValidationError(
                  new ValidationError("Password is required."),
                );
                return;
              }
              setValidationError(null);
              handleLogin(event, { email, password, login: login.mutate });
            }}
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
                  setValidationError(null);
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
                  setValidationError(null);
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
        {(validationError || login.error) && (
          <p role="alert" className="alert login-error">
            {validationError
              ? validationError.message
              : errorMessage(login.error)}
          </p>
        )}
      </main>
    </>
  );
}
