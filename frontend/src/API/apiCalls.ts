import type { ApiErrorBody } from "./types";
import { useGlobalStore } from "../store/useGlobalStore";
import {
  ActionInProgressError,
  ApiError,
  ConnectionError,
  InvalidResponseError,
} from "../ErrorClasses";

function isCancellation(error: unknown, signal?: AbortSignal | null): boolean {
  return (
    signal?.aborted === true ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null;
  };

  const isNonEmptyString = (value: unknown) => {
    return typeof value === "string" && value.trim().length > 0;
  };

  const isStringArray = (value: unknown) => {
    return (
      Array.isArray(value) && value.every((item) => typeof item === "string")
    );
  };
  function isOptional<T>(
    value: unknown,
    check: (value: unknown) => value is T,
  ): value is T | undefined {
    return value === undefined || check(value);
  }

  if (!isRecord(body)) return false;

  return (
    isNonEmptyString(body.message) &&
    isOptional(body.errors, Array.isArray) &&
    isOptional(body.errorMessages, isStringArray)
  );
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  //extra request settings like http method, body...
  //default is method=GET, body=none
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      credentials: "include", //include the cookies with the request - how cookies reach backend
      headers: {
        "Content-Type": "application/json", //request body is json
        ...options.headers, //extra request headers
      },
    });
  } catch (error) {
    // handle errors
    if (isCancellation(error, options.signal)) throw error;
    else {
      throw new ConnectionError("Could not reach the server.", {
        cause: error,
      });
    }
  }

  if (res.status === 401) {
    //unauthenticated
    useGlobalStore.getState().clearUser(); //log out if not already logged out
  }
  if (!res.ok) //reposnse arrived but invalid
  {
    const fallback = {
      message: res.statusText || "Request failed with HTTP status" + res.status,
    };
    let body: unknown;
    try {
      body = await res.json();
    } catch (error) {
      if (isCancellation(error, options.signal)) throw error;
    }
    throw new ApiError(res.status, isApiErrorBody(body) ? body : fallback);
  }
  if (res.status === 204)
    // 204 No Content - no body to parse
    return undefined as T;

  try {
    return await res.json();
  } catch (error) {
    if (isCancellation(error, options.signal)) throw error;
    throw new InvalidResponseError(
      "The server returned an invalid response.",
      res.status,
      { cause: error },
    );
  }
}

export async function apiMutation<T>(
  projectId: string,
  path: string,
  options: RequestInit & { method: "POST" | "PATCH" | "PUT" | "DELETE" },
): Promise<T> {
  const { canStartAction, finishAction } = useGlobalStore.getState();
  const action_available = canStartAction(projectId);
  if (!action_available) {
    throw new ActionInProgressError(
      "Another change to this project is in progress. Please try again.",
    );
  }
  try {
    return await apiFetch<T>(path, options);
  } finally {
    finishAction(projectId); // Release this project's lock at the end.
  }
}
