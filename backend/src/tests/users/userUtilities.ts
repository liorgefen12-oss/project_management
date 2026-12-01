import type { Context } from "koa";
import bcrypt from "bcryptjs";
import type { Kysely } from "kysely";
import request from "supertest";
import { vi } from "vitest";
import { createApp } from "../../01_app.js";
import type { Database } from "../../database/createDB.js";
import { getUserById, getUserByEmail } from "../../database/queries/users.js";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import { login } from "../../controllers/users.js";
import { createJwtService } from "../../functions/authentication/jwt.js";

export {
  //make the imported functions available to other files through this helper file
  //vi.mock will create mocks for this imported function
  getUserById,
  getUserByEmail,
  getAuditActionId,
  logAction,
  login,
};

//------ provides sample data and helper functions for login tests.

export const user = {
  user_id: "00000000-0000-4000-8000-000000000001",
  first_name: "Test",
  last_name: "User",
  email: "test@outlook.com",
  password: "",
};
export const testAuditActionIds: Record<string, number> = {
  "user log in": 1,
};

export function configureAuditActionMock() {
  vi.mocked(getAuditActionId).mockImplementation(async (_db, actionName) => {
    const actionId = testAuditActionIds[actionName];
    if (actionId === undefined) {
      throw new Error(`Unknown test action: ${actionName}`);
    }
    return actionId;
  });
}
const loginPassword = "correct-password";
export const loggedInUser = {
  user_id: user.user_id,
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
};

function createTestDatabase(): Kysely<Database> {
  const database = {} as Kysely<Database>;
  Object.assign(database, {
    transaction: () => ({
      execute: async (callback: (trx: Kysely<Database>) => unknown) =>
        callback(database),
    }),
  });
  return database;
}

//reates a small fake Koa context so a test can call login directly.
export function createContext(password = loginPassword) {
  return {
    state: {
      validated: {
        body: { email: user.email, password },
      },
    },
    database: createTestDatabase(),
    jwt: { createToken: vi.fn(() => "test.jwt.token") },
    cookies: { set: vi.fn() },
    throw(status: number, message: string): never {
      //this functions always throws - no return value of any kind.
      throw Object.assign(new Error(message), { status });
    },
  } as unknown as Context; //treat the object as koa context
}

//fake app for sending http requests
export function createUserApp() {
  const app = createApp({
    frontendOrigin: "http://localhost:5173",
  });
  app.context.database = createTestDatabase();
  app.context.jwt = createJwtService("test-secret-123456789012345678901234");
  return {
    agent: request.agent(app.callback()), //supertest client keeps the JWT cookie between requests
  };
}

export async function configureValidLogin() {
  //when this exported function is used, in other test files, it provides a valid, hashed, correct user password
  vi.mocked(getUserByEmail).mockResolvedValue({
    ...user,
    password: await bcrypt.hash(loginPassword, 4),
    //hash the correct password
    //with bcrypt cost = 4 (low cost, good for tests)
  });
  vi.mocked(getUserById).mockResolvedValue(loggedInUser);
  return loginPassword;
}
