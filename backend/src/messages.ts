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
    outlookEmailRequired: "outlook email is required, xxx@outlook.com",
    passwordRequired: "password Required",
    invalidTaskPosition: "Invalid Task Position",
    outOfRange: "out of range",
    malformedJson: "malformed JSON",
    nothingToUpdate: "No changes provided - nothing to update",
    projectDescriptionRequired: "Project description is required",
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
