import type { ZodError } from "zod";

/** Base error carrying its HTTP status and whether its message is safe to expose. */
export class DetailedError extends Error {
  readonly status: number;
  readonly expose: boolean;

  constructor(status: number, message: string) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.expose = status < 500;
  }
}

/** An entity lookup failed. */
export class NotFoundError extends DetailedError {
  readonly entity: string;
  readonly id?: string;

  constructor(entity: string, id?: string) {
    super(404, `${entity} not found`);
    this.entity = entity;
    this.id = id;
  }
}

/** A request failed schema validation. */
export class ZodValidationError extends DetailedError {
  readonly issues: ZodError["issues"];

  constructor(zodError: ZodError, message = "Validation failed") {
    super(400, message);
    this.issues = zodError.issues;
  }
}

/** A number is outside the supported range. */
export class OutOfRangeError extends DetailedError {
  constructor(message = "A number is too large") {
    super(400, message);
  }
}

/** Input could not be parsed, such as malformed JSON. */
export class MalformedInputError extends DetailedError {
  constructor(
    message = "Request body contains invalid JSON, please check for typos",
  ) {
    super(400, message);
  }
}

/** The request conflicts with the current state of a resource. */
export class ConflictError extends DetailedError {
  constructor(message: string) {
    super(409, message);
  }
}

/** A task or project business rule prevents the requested action. */
export class BusinessRulesError extends DetailedError {
  constructor(message = "Rule violation") {
    super(409, message);
  }
}
