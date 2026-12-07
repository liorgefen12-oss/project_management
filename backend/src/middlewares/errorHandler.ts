import type { Context, Next } from "koa";
import { z } from "zod";
import {
  FOREIGN_KEY_VIOLATION,
  NUMERIC_OVERFLOW,
  PROJECT_NAME_UNIQUE_CONSTRAINT,
  TASK_POSITION_UNIQUE_CONSTRAINT,
  UNIQUE_CONSTRAINT,
} from "../database/errorCodes.js";
import {
  BadRequestError,
  BusinessRulesError,
  ConflictError,
  DetailedError,
  NotAuthenticatedError,
  NotFoundError,
} from "../errorClasses.js";
import { messages } from "../messages.js";

type ErrorResponse = {
  status: number;
  body: {
    message: string;
    errors?: unknown[];
    errorMessages?: string[];
  };
};

export async function errorHandler(ctx: Context, next: Next) {
  try {
    await next();
  } catch (err: unknown) {
    const handledError = mapDatabaseError(err);
    let response: ErrorResponse = {
      status: 500,
      body: { message: "Internal server error" },
    };

    if (handledError instanceof SyntaxError) {
      response = {
        status: 400,
        body: { message: messages[400].malformedJson },
      };
    }
    //zod error
    else if (handledError instanceof z.ZodError) {
      response = {
        status: 400,
        body: {
          message: "Invalid request",
          errors: handledError.issues,
          errorMessages: handledError.issues.map((issue) => issue.message),
        },
      };
    }
    //bad request 400
    else if (handledError instanceof BadRequestError) {
      response = {
        status: 400,
        body: { message: handledError.message },
      };
    }
    //user not authenticated (401)
    else if (handledError instanceof NotAuthenticatedError) {
      response = {
        status: 401,
        body: { message: handledError.message },
      };
    }
    //entity not found (404)
    else if (handledError instanceof NotFoundError) {
      response = {
        status: 404,
        body: { message: handledError.message },
      };
    }
    //conflict (409)
    else if (handledError instanceof ConflictError) {
      response = {
        status: 409,
        body: { message: handledError.message },
      };
    }
    //specific business rule violation
    else if (handledError instanceof BusinessRulesError) {
      response = {
        status: 409,
        body: { message: handledError.message },
      };
    }
    //specific error but non of the above
    else if (handledError instanceof DetailedError) {
      response = {
        status: handledError.status,
        body: {
          message:
            handledError.status < 500
              ? handledError.message
              : "Internal server error",
        },
      };
    }

    ctx.status = response.status;
    ctx.body = response.body;
    if (response.status >= 500) console.error(err);
  }
}

type PostgresErrorLike = { code: string; constraint?: string };

function isPostgresError(error: unknown): error is PostgresErrorLike {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  );
}

function mapDatabaseError(error: unknown): unknown {
  if (!isPostgresError(error)) return error;

  if (error.code === String(NUMERIC_OVERFLOW)) {
    return new BadRequestError("outOfRange");
  } else if (error.code === String(UNIQUE_CONSTRAINT)) {
    if (error.constraint === PROJECT_NAME_UNIQUE_CONSTRAINT) {
      return new ConflictError("projectAlreadyExists");
    } else if (error.constraint === TASK_POSITION_UNIQUE_CONSTRAINT) {
      return new ConflictError("taskPositionTaken");
    }
  } else if (
    error.code === String(FOREIGN_KEY_VIOLATION) &&
    (error.constraint === "tasks_project_fkey" ||
      error.constraint === "task_predecessors_task_id_fkey" ||
      error.constraint === "task_predecessors_predecessor_id_fkey")
  ) {
    return new ConflictError("taskReferenceMissing");
  }
  return error;
}
