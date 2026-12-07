import type { ApiErrorBody } from "./API/types";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class ConnectionError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "ConnectionError";
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: ApiErrorBody,
    options?: ErrorOptions,
  ) {
    super(body.message, options);
    this.name = "ApiError";
  }
}

export class InvalidResponseError extends Error {
  constructor(
    message: string,
    public status?: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "InvalidResponseError";
  }
}

export class ActionInProgressError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActionInProgressError";
  }
}

// Readable text for any error thrown by apiFetch (validation errors list every issue)
export function errorMessage(
  error: unknown,
  fallback = "Could not reach the server",
) {
  if (error instanceof ApiError) {
    return error.body.errorMessages?.length
      ? error.body.errorMessages.join(", ")
      : error.body.message;
  }
  if (
    error instanceof ValidationError ||
    error instanceof ConnectionError ||
    error instanceof InvalidResponseError ||
    error instanceof ActionInProgressError
  ) {
    return error.message;
  }
  return fallback;
}
