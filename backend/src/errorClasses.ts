import type { ZodError } from "zod";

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
  constructor(message: string = "not authenticated") {
    super(401, message);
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

/** A request failed schema validation. */
export class ZodValidationError extends DetailedError {
  readonly issues: ZodError["issues"];

  constructor(zodError: ZodError, message = "Validation failed") {
    super(400, message);
    this.issues = zodError.issues;
  }
}

//bad request logic
export enum BadRequest {
  OutlookEmailRequired = "outlook email is required, xxx@outlook.com",
  PasswordRequired = "password Required",
  InvalidTaskPosition = "Invalid Task Position",
  OutOfRange = "out of range",
  MalformedJson = "malformed JSON",
  ProjectAlreadyExists = "A project with this name already exists",
  TaskPositionTaken = "A task already exists in this position",
  TaskReferenceMissing = "Project or predecessor no longer exists",
  TaskAlreadyExecuted = "Task was already executed",
  ExecutedTaskReadOnly = "Executed tasks are read-only",
  InsufficientBudget = "Not enough budget",
  InvalidPredecessors = "Task predecessors must exist and be executed without cycles",
  nothingToUpdate = "No changes provided - nothing to update",
  CompletePredecessorFirst = "Complete predecessor first",
}

export function isBadRequest(value: unknown): value is BadRequest {
  return (
    typeof value === "string" &&
    Object.values(BadRequest).some((violation) => violation === value)
  );
}

/** A client input error, identified by its enum value. */
export class BadRequestError extends DetailedError {
  readonly badRequest: BadRequest;

  constructor(message: string) {
    if (!isBadRequest(message)) {
      throw new TypeError(`Unknown bad request cause: ${message}`);
    }
    super(400, message);
    this.badRequest = message;
  }
}

/** The request conflicts with the current state of a resource. */
export class ConflictError extends DetailedError {
  constructor(message: string) {
    super(409, message);
  }
}
//----business rules violation logic

/** The request violates the management business rules*/
export enum RuleViolation {
  CyclicPredecessors = "no cycles in tasks dependancy connections",
  InvalidPredecessorPosition = "a task cannot be before its predecessor",
  SelfPredecessor = "a task cannot be its own predecessor",
  SameProjectPredecessors = "predecessor must belong to the same project",
  ProjectAlreadyExists = "A project with this name already exists",
  TaskPositionTaken = "A task already exists in this position",
  TaskReferenceMissing = "Project or predecessor no longer exists",
  TaskAlreadyExecuted = "Task was already executed",
  ExecutedTaskReadOnly = "Executed tasks are read-only",
  InsufficientBudget = "Not enough budget",
  InvalidPredecessors = "Task predecessors must exist and be executed without cycles",
  CompletePredecessorFirst = "Complete predecessor first",
  ProjectCompleted = "Completed projects are read-only",
  ProjectTasksNotExecuted = "All project tasks must be executed first",
}

export function isRuleViolation(value: unknown): value is RuleViolation {
  return (
    typeof value === "string" &&
    Object.values(RuleViolation).some((violation) => violation === value)
  );
}

export function ruleViolationMessage(
  violation: RuleViolation,
  taskName?: string,
): string {
  return violation === RuleViolation.CompletePredecessorFirst
    ? `Complete "${taskName ?? ""}" first`
    : violation;
}

/** A task or project business rule prevents the requested action. */
export class BusinessRulesError extends DetailedError {
  readonly violation: RuleViolation;

  constructor(violation: string, taskName?: string) {
    if (!isRuleViolation(violation)) {
      throw new TypeError(`Unknown business rule violation: ${violation}`);
    }
    super(409, ruleViolationMessage(violation, taskName));
    this.violation = violation;
  }
}
