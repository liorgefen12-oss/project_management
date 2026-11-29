export type ApiError = {
  message: string;
  status: number;
};

export const errors = {
  // Generic
  validationFailed: { message: "Invalid request data", status: 400 },
  routeNotFound: { message: "Route not found", status: 404 },
  tooManyRequests: {
    message: "Too many requests, try again later",
    status: 429,
  },
  internalServerError: { message: "Internal server error", status: 500 },

  // Auth
  unauthenticated: { message: "Unauthenticated", status: 401 },
  invalidCredentials: { message: "Invalid email or password", status: 401 },
  authenticationExpired: {
    message: "Authentication expired, please log in again",
    status: 401,
  },
  forbidden: { message: "You don't have permission to do this", status: 403 },

  // Users
  userNotFound: { message: "User not found", status: 404 },
  emailAlreadyExists: { message: "Email already exists", status: 409 },
  invalidEmailDomain: {
    message: "Email must be in the format <name>@outlook.com",
    status: 400,
  },
  weakPassword: { message: "Password does not meet requirements", status: 400 },

  // Projects
  projectNotFound: { message: "Project not found", status: 404 },
  projectNameExists: { message: "Project name already exists", status: 409 },
  invalidProjectBudget: {
    message: "Project budget must be a non-negative integer",
    status: 400,
  },

  // Tasks – CRUD
  taskNotFound: { message: "Task not found", status: 404 },
  taskNotInProject: {
    message: "Task does not belong to this project",
    status: 400,
  },
  invalidTaskCost: {
    message: "Task cost must be a non-negative integer",
    status: 400,
  },
  invalidTaskValue: {
    message: "Task value must be a non-negative integer",
    status: 400,
  },
  invalidTaskSteps: {
    message: "Task steps must be a positive integer",
    status: 400,
  },

  // Tasks – predecessor
  predecessorNotFound: { message: "Predecessor task not found", status: 404 },
  predecessorIsSelf: {
    message: "A task cannot be its own predecessor",
    status: 400,
  },
  predecessorOtherProject: {
    message: "Predecessor must be in the same project",
    status: 400,
  },
  predecessorCycle: {
    message: "Predecessor would create a circular dependency",
    status: 400,
  },
  predecessorNotExecuted: {
    message: "Predecessor task must be executed first",
    status: 409,
  },

  // Tasks – execution
  taskAlreadyExecuted: { message: "Task was already executed", status: 409 },
  insufficientBudget: {
    message: "Not enough budget to execute this task",
    status: 409,
  },

  // Tasks – ordering (drag & drop)
  invalidPosition: { message: "Invalid task position", status: 400 },
  positionConflict: { message: "Position is already taken", status: 409 },
  moveBeforePredecessor: {
    message: "Cannot move a task before its predecessor",
    status: 409,
  },
  moveAfterSuccessor: {
    message: "Cannot move a task after a task that depends on it",
    status: 409,
  },
  moveExecutedTask: { message: "Cannot reorder an executed task", status: 409 },
} as const satisfies Record<string, ApiError>;

export type ErrorKey = keyof typeof errors;
