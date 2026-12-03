import {
  messages,
  type BadRequestKey,
  type ConflictKey,
  type NotAuthenticatedKey,
} from "./messages.js";

/** Base error carries its HTTP status. */
export class DetailedError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = new.target.name;
    this.status = status;
  }
}

export class NotAuthenticatedError extends DetailedError {
  readonly message: NotAuthenticatedKey;
  constructor(message: NotAuthenticatedKey = "invalidCredentials") {
    super(401, messages[401][message]);
    this.message = message;
  }
}

/** entities that can be looked for but not found */
export enum Entity {
  Project = "project",
  Task = "task",
  Predecessor = "predecessor",
  User = "user",
}

/** An entity lookup failed. */
export class NotFoundError extends DetailedError {
  readonly entity: Entity;
  readonly id?: string;

  constructor(entity: Entity, id?: string) {
    super(404, `${entity} not found`);
    this.entity = entity;
    this.id = id;
  }
}

// ---- bad request logic

/** A client input error, identified by its messages[400] key. */
export class BadRequestError extends DetailedError {
  readonly badRequest: BadRequestKey;

  constructor(key: BadRequestKey) {
    super(400, messages[400][key]);
    this.badRequest = key;
  }
}

// ---- conflict logic

/** The request conflicts with the current state of a resource. */
export class ConflictError extends DetailedError {
  readonly conflict: ConflictKey;

  constructor(key: ConflictKey) {
    super(409, messages[409][key]);
    this.conflict = key;
  }
}

// ---- business rules violation logic

export function ruleViolationMessage(
  violation: ConflictKey,
  taskName?: string,
): string {
  return violation === "completePredecessorFirst"
    ? `Complete "${taskName ?? ""}" first`
    : messages[409][violation];
}

/** A task or project business rule prevents the requested action. */
export class BusinessRulesError extends DetailedError {
  readonly violation: ConflictKey;

  constructor(violation: ConflictKey, taskName?: string) {
    super(409, ruleViolationMessage(violation, taskName));
    this.violation = violation;
  }
}
