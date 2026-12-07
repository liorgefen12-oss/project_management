import type { SubmitEvent } from "react";
import type { LoginInput } from "../API/types";

export function handleLogin(
  event: SubmitEvent<HTMLFormElement>,
  ctx: LoginInput & { login: (input: LoginInput) => void },
) {
  event.preventDefault(); //stop the browser from reloading the page on submit
  ctx.login({ email: ctx.email, password: ctx.password });
}
