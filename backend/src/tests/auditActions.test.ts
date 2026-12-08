import Koa from "koa";
import { bodyParser } from "@koa/bodyparser";
import {
  DummyDriver,
  Kysely,
  PostgresAdapter,
  PostgresIntrospector,
  PostgresQueryCompiler,
} from "kysely";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Database, Task } from "../database/interfaces.js";
import { logAction } from "../database/queries/audit_logs.js";
import {
  areAllProjectTasksExecuted,
  getProjectById,
  getProjectByIdForUpdate,
  projectExists,
  spendBudgetOnTask,
} from "../database/queries/projects/index.js";
import {
  getTaskByIdForUpdate,
  getTaskById,
  getTaskProjectBudget,
  getTaskAllPredecessors,
  areTaskPredecessorsExecuted,
  getTaskProject,
  insertTask,
  markExecuted,
  updateTask,
  updateTaskPosition,
  getProjectBoardTasks,
  getProjectTaskPredecessors,
} from "../database/queries/tasks/index.js";
import { projectsRouter } from "../routers/projects.js";
import { tasksRouter } from "../routers/tasks.js";
import { errorHandler } from "../middlewares/errorHandler.js";
import { createJwtService } from "../functions/authentication/jwt.js";
import { getAuditActionId } from "../database/queries/audit_logs.js";
import { AUTH_COOKIE } from "../config/cookieSettings.js";

const AUDIT_ACTION_IDS = {
  userLogIn: 2,
  userLogOut: 1,
  projectSignIn: 3,
  projectSignOut: 4,
  projectCompleted: 5,
  taskCompleted: 6,
  taskCreated: 11,
  taskUpdated: 12,
  projectUpdated: 74,
  unavailableTask: 7,
};
const auditActionIdByName: Record<string, number> = {
  "user log in": AUDIT_ACTION_IDS.userLogIn,
  "user log out": AUDIT_ACTION_IDS.userLogOut,
  "project sign in": AUDIT_ACTION_IDS.projectSignIn,
  "project sign out": AUDIT_ACTION_IDS.projectSignOut,
  "project completed": AUDIT_ACTION_IDS.projectCompleted,
  "task completed": AUDIT_ACTION_IDS.taskCompleted,
  "task created": AUDIT_ACTION_IDS.taskCreated,
  "project updated": AUDIT_ACTION_IDS.projectUpdated,
  "popup - unavailable task": AUDIT_ACTION_IDS.unavailableTask,
};

vi.mock("../database/queries/audit_logs.js", () => ({
  getAuditActionId: vi.fn(),
  logAction: vi.fn(),
}));
vi.mock("../database/queries/projects/index.js", () => ({
  areAllProjectTasksExecuted: vi.fn(),
  projectExists: vi.fn(),
  spendBudgetOnTask: vi.fn(),
  getAllProjects: vi.fn(),
  getProjectById: vi.fn(),
  getProjectByIdForUpdate: vi.fn(),
  insertProject: vi.fn(),
  updateProject: vi.fn(),
  refreshGoals: vi.fn(),
}));
vi.mock("../database/queries/tasks/index.js", () => ({
  getTaskByIdForUpdate: vi.fn(),
  getTaskById: vi.fn(),
  getTaskAllPredecessors: vi.fn(),
  areTaskPredecessorsExecuted: vi.fn(),
  getTaskProject: vi.fn(),
  insertTask: vi.fn(),
  markExecuted: vi.fn(),
  getTaskProjectBudget: vi.fn(),
  getProjectBoardTasks: vi.fn(),
  getProjectTaskPredecessors: vi.fn(),
  updateTask: vi.fn(),
  updateTaskPosition: vi.fn(),
}));

const userId = "00000000-0000-4000-8000-000000000001";
const projectId = "00000000-0000-4000-8000-000000000002";
const taskId = "00000000-0000-4000-8000-000000000003";
const task: Task = {
  task_id: taskId,
  task_name: "Test task",
  description: "",
  project: projectId,
  cost: 10,
  value: 5,
  steps: 1,
  position: 1,
  executed: false,
};
const boardTask = {
  ...task,
  predecessor_ids: [],
} satisfies Awaited<ReturnType<typeof getProjectBoardTasks>>[number];
const updatedProject = { project_id: projectId,
      completed: false, budget: 90, value: 5 };
const driver = new DummyDriver();
const commitTransaction = vi.spyOn(driver, "commitTransaction");
const rollbackTransaction = vi.spyOn(driver, "rollbackTransaction");
const database = new Kysely<Database>({
  dialect: {
    createDriver: () => driver,
    createAdapter: () => new PostgresAdapter(),
    createQueryCompiler: () => new PostgresQueryCompiler(),
    createIntrospector: (db) => new PostgresIntrospector(db),
  },
});
const app = new Koa();
app.context.database = database;
app.context.jwt = createJwtService("audit-test-secret-12345678901234567890");
const testToken = app.context.jwt.createToken(userId);
app.use(errorHandler);
app.use(bodyParser());
app.use(async (ctx, next) => {
  ctx.request.headers.cookie = `${AUTH_COOKIE}=${testToken}`;
  await next();
});
app.use(projectsRouter.routes());
app.use(tasksRouter.routes());

describe("controller audit actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getAuditActionId).mockImplementation(async (_db, actionName) => {
      const actionId = auditActionIdByName[actionName];
      if (actionId === undefined) {
        throw new Error(`Unknown test action: ${actionName}`);
      }
      return actionId;
    });
    vi.mocked(projectExists).mockResolvedValue(true);
    vi.mocked(getTaskByIdForUpdate).mockResolvedValue(task);
    vi.mocked(getTaskById).mockResolvedValue(task);
    vi.mocked(getTaskProjectBudget).mockResolvedValue({
      budget: updatedProject.budget,
    });
    vi.mocked(getTaskAllPredecessors).mockResolvedValue([]);
    vi.mocked(areTaskPredecessorsExecuted).mockResolvedValue(true);
    vi.mocked(getTaskProject).mockResolvedValue(projectId);
    vi.mocked(getProjectBoardTasks).mockResolvedValue([boardTask]);
    vi.mocked(getProjectTaskPredecessors).mockResolvedValue([]);
    vi.mocked(getProjectById).mockResolvedValue({
      ...updatedProject,
      name: "Project",
      description: "",
      goals: null,
      goals_met: null,
    });
    vi.mocked(getProjectByIdForUpdate).mockResolvedValue({
      ...updatedProject,
      name: "Project",
      description: "",
      goals: null,
      goals_met: null,
    });
    vi.mocked(spendBudgetOnTask).mockResolvedValue(updatedProject);
    vi.mocked(areAllProjectTasksExecuted).mockResolvedValue(false);
  });

  it("logs a project sign-in with its user and project", async () => {
    const response = await request(app.callback()).post(
      `/projects/${projectId}/sign-in`,
    );

    expect(response.status).toBe(204);
    expect(logAction).toHaveBeenCalledWith(
      database,
      userId,
      AUDIT_ACTION_IDS.projectSignIn,
      { projectId },
    );
  });

  it("logs task completion and a project update inside the transaction", async () => {
    const response = await request(app.callback()).post(
      `/tasks/${taskId}/execute`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual(updatedProject);
    expect(vi.mocked(logAction).mock.calls.map((call) => call[2])).toEqual([
      AUDIT_ACTION_IDS.taskCompleted,
      AUDIT_ACTION_IDS.projectUpdated,
    ]);
    for (const [db, actor, , ids] of vi.mocked(logAction).mock.calls) {
      expect(db.isTransaction).toBe(true);
      expect(actor).toBe(userId);
      expect(ids).toEqual({ projectId, taskId });
    }
  });

  it("logs an unavailable task without executing it", async () => {
    vi.mocked(spendBudgetOnTask).mockResolvedValue(undefined);

    const response = await request(app.callback()).post(
      `/tasks/${taskId}/execute`,
    );

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Not enough budget");
    expect(logAction).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      userId,
      AUDIT_ACTION_IDS.unavailableTask,
      { projectId, taskId },
    );
    expect(markExecuted).not.toHaveBeenCalled();
    expect(commitTransaction).toHaveBeenCalledOnce();
    expect(rollbackTransaction).not.toHaveBeenCalled();
  });

  it("rolls back task execution if auditing fails", async () => {
    vi.mocked(logAction).mockRejectedValue(new Error("Audit write failed"));
    const onError = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const response = await request(app.callback()).post(
        `/tasks/${taskId}/execute`,
      );

      expect(response.status).toBe(500);
      expect(commitTransaction).not.toHaveBeenCalled();
      expect(rollbackTransaction).toHaveBeenCalledOnce();
      expect(onError).toHaveBeenCalled();
    } finally {
      onError.mockRestore();
    }
  });

  it("blocks cyclic dependencies even when the returned predecessors are all executed", async () => {
    vi.mocked(areTaskPredecessorsExecuted).mockResolvedValue(false);
    vi.mocked(getTaskAllPredecessors).mockResolvedValue([
      { task_id: userId, executed: true },
    ]);
    const response = await request(app.callback()).post(
      `/tasks/${taskId}/execute`,
    );
    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      "Task predecessors must exist and be executed without cycles",
    );
    expect(markExecuted).not.toHaveBeenCalled();
    expect(spendBudgetOnTask).not.toHaveBeenCalled();
  });

  it.each([
    ["ready", true],
    ["unfinished", false],
  ])("reports executable status for a %s task", async (reason, executable) => {
    vi.mocked(areTaskPredecessorsExecuted).mockResolvedValue(
      reason === "ready",
    );

    const response = await request(app.callback()).get(
      `/tasks/${taskId}/executable`,
    );
    expect(response.status).toBe(200);
    expect(response.text).toBe(JSON.stringify(executable));
    expect(markExecuted).not.toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();
  });

  it("requires authentication", async () => {
    const anonymousApp = new Koa();
    anonymousApp.use(errorHandler);
    anonymousApp.use(tasksRouter.routes());
    anonymousApp.use(projectsRouter.routes());
    const anonymous = request(anonymousApp.callback());

    expect((await anonymous.get(`/tasks/${taskId}/executable`)).status).toBe(401);
    expect(
      (await anonymous.get(`/projects/${projectId}/tasks?executed=false`)).status,
    ).toBe(401);
    expect(
      (await anonymous.patch(`/tasks/${taskId}`).send({ task_name: "Edited" }))
        .status,
    ).toBe(401);
    expect(
      (await anonymous.patch(`/tasks/${taskId}/position`).send({ position: 1 }))
        .status,
    ).toBe(401);
    expect(getTaskById).not.toHaveBeenCalled();
    expect(updateTask).not.toHaveBeenCalled();
    expect(updateTaskPosition).not.toHaveBeenCalled();
  });

  const taskBody = {
    task_name: "New task",
    description: "Task description",
    cost: 1,
    value: 1,
    steps: 1,
    project: projectId,
  };

  it("creates a task after its predecessors and audits it in the same transaction", async () => {
    vi.mocked(insertTask).mockResolvedValue(task);
    vi.mocked(getProjectBoardTasks).mockResolvedValue([
      { ...boardTask, position: 1 },
      { ...boardTask, task_id: userId, position: 2 },
    ]);
    const response = await request(app.callback())
      .post("/tasks/")
      .send({ ...taskBody, predecessor_ids: [userId] });

    expect(response.status).toBe(201);
    expect(insertTask).toHaveBeenCalledWith(
      expect.objectContaining({ isTransaction: true }),
      { ...taskBody, position: 3 },
      [userId],
    );
    expect(logAction).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ isTransaction: true }),
      userId,
      AUDIT_ACTION_IDS.taskCreated,
      { projectId, taskId },
    );
    expect(vi.mocked(logAction).mock.calls[0]![0]).toBe(
      vi.mocked(insertTask).mock.calls[0]![0],
    );
    expect(commitTransaction).toHaveBeenCalledOnce();
  });

  it("rejects a predecessor from another project", async () => {
    vi.mocked(getTaskProject)
      .mockResolvedValueOnce(projectId)
      .mockResolvedValueOnce(taskId);
    const response = await request(app.callback())
      .post("/tasks/")
      .send({ ...taskBody, predecessor_ids: [userId, taskId] });

    expect(response.status).toBe(409);
    expect(insertTask).not.toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();
    expect(rollbackTransaction).toHaveBeenCalledOnce();
  });

  it("appends a new task after the last board position, ignoring gaps", async () => {
    vi.mocked(insertTask).mockResolvedValue(task);
    vi.mocked(getProjectBoardTasks).mockResolvedValue([
      { ...boardTask, position: 1 },
      { ...boardTask, task_id: userId, position: 5 },
    ]);
    const response = await request(app.callback())
      .post("/tasks/")
      .send(taskBody);
    expect(response.status).toBe(201);
    expect(insertTask).toHaveBeenCalledWith(
      expect.anything(),
      { ...taskBody, position: 6 },
      [],
    );
  });

  it("returns 400 instead of 500 when a database integer overflows", async () => {
    vi.mocked(spendBudgetOnTask).mockRejectedValue({ code: "22003" });
    const response = await request(app.callback()).post(
      `/tasks/${taskId}/execute`,
    );
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "out of range" });
    expect(rollbackTransaction).toHaveBeenCalledOnce();
  });

  it("rejects assigning a later task as a predecessor", async () => {
    vi.mocked(getTaskByIdForUpdate).mockResolvedValue({ ...task, position: 2 });
    vi.mocked(getProjectBoardTasks).mockResolvedValue([
      { ...boardTask, task_id: userId, position: 3 },
      { ...boardTask, position: 2 },
    ]);
    const response = await request(app.callback())
      .patch(`/tasks/${taskId}`)
      .send({ predecessor_ids: [userId] });
    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      message: "a task cannot be before its predecessor",
    });
    expect(updateTask).not.toHaveBeenCalled();
  });

  it("moves a task across executed tasks and returns the reordered board", async () => {
    const reordered = [{ ...boardTask, position: 2 }];
    vi.mocked(getProjectBoardTasks)
      .mockResolvedValueOnce([
        boardTask,
        { ...boardTask, task_id: userId, position: 2, executed: true },
      ])
      .mockResolvedValueOnce(reordered);
    const response = await request(app.callback())
      .patch(`/tasks/${taskId}/position`)
      .send({ position: 2 });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Task moved successfully",
      tasks: reordered,
    });
    expect(updateTaskPosition).toHaveBeenCalledWith(
      expect.objectContaining({ isTransaction: true }),
      taskId,
      2,
    );
  });

  it("rejects a move that would place a dependent before its predecessor", async () => {
    vi.mocked(getProjectBoardTasks).mockResolvedValue([
      { ...boardTask, position: 1 },
      { ...boardTask, task_id: userId, position: 2 },
    ]);
    vi.mocked(getProjectTaskPredecessors).mockResolvedValue([
      { task_id: userId, predecessor_id: taskId },
    ]);
    const response = await request(app.callback())
      .patch(`/tasks/${taskId}/position`)
      .send({ position: 2 });
    expect(response.status).toBe(409);
    expect(updateTaskPosition).not.toHaveBeenCalled();
    expect(rollbackTransaction).toHaveBeenCalledOnce();
  });

  it("allows a move when only an already out-of-order dependency exists", async () => {
    const otherId = "33333333-3333-4333-8333-333333333333";
    vi.mocked(getProjectBoardTasks).mockResolvedValue([
      { ...boardTask, position: 1 },
      { ...boardTask, task_id: userId, position: 2 },
      { ...boardTask, task_id: otherId, position: 3 },
    ]);
    // userId depends on otherId but is already placed before it
    vi.mocked(getProjectTaskPredecessors).mockResolvedValue([
      { task_id: userId, predecessor_id: otherId },
    ]);
    const response = await request(app.callback())
      .patch(`/tasks/${taskId}/position`)
      .send({ position: 3 });
    expect(response.status).toBe(200);
    expect(updateTaskPosition).toHaveBeenCalled();
  });
});