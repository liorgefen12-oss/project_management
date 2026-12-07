export const messages = {
  //successful request, info only
  200: {
    taskUpdatedSuccessfully: "Task updated successfully",
    taskMovedSuccessfully: "Task moved successfully",
    projectUpdatedSuccessfully: "Project updated successfully",
  },

  //successful creation
  201: {
    projectCreatedSuccessfully: "Project created successfully",
    taskCreatedSuccessfully: "Task created successfully",
  },

  // Bad requests
  400: {
    //required fileds
    userDoesntExist: "the entered email adress or password is incorrect",
    outlookEmailRequired: "A valid Outlook email is required",
    passwordRequired: "password is required",
    projectNameRequired: "project name is required",
    taskNameRequired: "task name is required",

    requiredField: "This field is required",
    positiveIntegerRequired: "Must be a positive integer",
    projectDescriptionRequired: "Project description is required",
    taskDescriptionRequired: "task description is required",

    //invalid input
    invalidUuid: "A valid ID is required",
    invalidBoolean: "Must be true or false",
    invalidTaskPosition: "Invalid Task Position",
    invalidUrl: "Must be a valid URL",
    jwtSecretTooShort: "JWT_SECRET must be at least 32 characters",
    jwtSecretTooLong: "JWT_SECRET must be no more than 80 characters",
    outOfRange: "out of range",
    malformedJson: "malformed JSON",
    nothingToUpdate: "No changes provided - nothing to update",
  },

  //wrong credentials
  401: {
    invalidCredentials: "The email adress or password you entered is incorrect",
    userNotFound: "User not found",
    invalidToken: "Invalid token",
  },

  // Conflicts and business rule violations
  409: {
    // conflicts
    projectAlreadyExists: "A project with this name already exists",
    taskPositionTaken: "A task already exists in this position",
    taskReferenceMissing: "Project or predecessor no longer exists",
    taskAlreadyExecuted: "Task was already executed",
    executedTaskReadOnly: "Executed tasks are read-only",
    insufficientBudget: "Not enough budget",
    invalidPredecessors:
      "Task predecessors must exist and be executed without cycles",
    completePredecessorFirst: "Complete predecessor first",

    // rule violations
    cyclicPredecessors: "no cycles in tasks dependency connections",
    invalidPredecessorPosition: "a task cannot be before its predecessor",
    selfPredecessor: "a task cannot be its own predecessor",
    sameProjectPredecessors: "predecessor must belong to the same project",
    projectCompleted: "Completed projects are read-only",
    projectTasksNotExecuted: "All project tasks must be executed first",
  },
} as const;

export type BadRequestKey = keyof (typeof messages)[400];
export type ConflictKey = keyof (typeof messages)[409];
export type NotAuthenticatedKey = keyof (typeof messages)[401];
