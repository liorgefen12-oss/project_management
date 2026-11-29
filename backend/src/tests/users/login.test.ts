import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../database/queries/users.js", () => ({
  getUserByEmail: vi.fn(),
  getUserById: vi.fn(),
}));
vi.mock("../../database/queries/audit_logs.js", () => ({
  getAuditActionId: vi.fn(),
  logAction: vi.fn(),
  getLogs: vi.fn(),
  getLogsByProjectId: vi.fn(),
  getLogsByProjectName: vi.fn(),
}));

import {
  configureAuditActionMock,
  configureValidLogin,
  createContext,
  createUserApp,
  getUserById,
  getUserByEmail,
  getAuditActionId,
  loggedInUser,
  login,
  logAction,
  testAuditActionIds,
  user,
} from "./userUtilities.js";

describe("user login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    configureAuditActionMock();
  });

  it("sets a JWT cookie after successful login", async () => {
    const password = "correct-password";
    vi.mocked(getUserByEmail).mockResolvedValue({
      ...user,
      password: await bcrypt.hash(password, 4),
    });
    const ctx = createContext(password);
    await login(ctx);

    expect(ctx.jwt.createToken).toHaveBeenCalledWith(user.user_id);
    expect(ctx.cookies.set).toHaveBeenCalledWith(
      "token",
      "test.jwt.token",
      expect.objectContaining({ httpOnly: true }),
    );
    expect(ctx.body).toEqual({
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
    });
  });

  it("does not authenticate when the password is incorrect", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue({
      ...user,
      password: await bcrypt.hash("different-password", 4),
    });
    const ctx = createContext("correct-password");

    await expect(login(ctx)).rejects.toMatchObject({
      status: 401,
      message: "Invalid email or password",
    });

    expect(ctx.cookies.set).not.toHaveBeenCalled();
  });

  it("uses the JWT cookie for the next /users/me request", async () => {
    const { agent } = createUserApp();
    const password = await configureValidLogin();
    const loginResponse = await agent
      .post("/users/login")
      .send({ email: user.email, password });
    const currentUserResponse = await agent.get("/users/me");

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.headers["set-cookie"]).toBeDefined();
    expect(currentUserResponse.status).toBe(200);
    expect(currentUserResponse.body).toEqual(loggedInUser);
    expect(getUserById).toHaveBeenCalledWith(expect.anything(), user.user_id);
    expect(logAction).toHaveBeenCalledWith(
      expect.anything(),
      user.user_id,
      testAuditActionIds["user log in"],
    );
    expect(getAuditActionId).toHaveBeenCalledWith(
      expect.anything(),
      "user log in",
    );
  });
});
