import type { ApiErrorBody } from "./types";
import { useGlobalStore } from "../store/useGlobalStore";
import { ApiError } from "../ErrorClasses";

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  //extra request settings like http method, body...
  //default is method=GET, body=none
): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    credentials: "include", //include the cookies with the request - how cookies reach backend
    headers: {
      "Content-Type": "application/json", //request body is json
      ...options.headers, //extra request headers
    },
  });

  if (res.status === 401) {
    //unauthenticated
    useGlobalStore.getState().clearUser(); //log out if not already logged out
  }
  if (!res.ok) {
    const body = await res
      .json()
      .catch(() => ({ message: res.statusText }) as ApiErrorBody);
    throw new ApiError(res.status, body);
  }
  // 204 No Content (logout, project sign in/out) has no body to parse
  if (res.status === 204) return undefined as T;
  return res.json();
}

export async function apiMutation<T>(
  projectId: string,
  path: string,
  options: RequestInit & { method: "POST" | "PATCH" | "PUT" | "DELETE" },
): Promise<T> {
  const { canStartAction, finishAction } = useGlobalStore.getState();
  const action_available = canStartAction(projectId);
  if (!action_available) {
    throw new ApiError(409, {
      message:
        "Another change to this project is in progress. Please try again.",
    });
  }
  try {
    return await apiFetch<T>(path, options);
  } finally {
    finishAction(projectId); // Release this project's lock at the end.
  }
}
