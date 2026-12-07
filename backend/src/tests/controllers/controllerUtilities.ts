import Koa from "koa";
import { bodyParser } from "@koa/bodyparser";
import {
  DummyDriver,
  Kysely,
  PostgresAdapter,
  PostgresIntrospector,
  PostgresQueryCompiler,
} from "kysely";
import { vi } from "vitest";
import type { Database } from "../../database/interfaces.js";
import {
  getAuditActionId,
  logAction,
} from "../../database/queries/audit_logs.js";
import {
  areAllProjectTasksExecuted,
  getProjectById,
  getProjectByIdForUpdate,
  projectExists,
  spendBudgetOnTask,
  insertProject,
  updateProject,
  refreshGoals,
} from "../../database/queries/projects/index.js";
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
  getProjectBoardTasks,
  getProjectTaskPredecessors,
} from "../../database/queries/tasks/index.js";
import { projectsRouter } from "../../routers/projects.js";
import { tasksRouter } from "../../routers/tasks.js";
import { errorHandler } from "../../middlewares/errorHandler.js";
import { createJwtService } from "../../functions/authentication/jwt.js";
import { AUTH_COOKIE } from "../../config/cookieSettings.js";

//export the imported functions for other files' readability
export {
  areAllProjectTasksExecuted,
  areTaskPredecessorsExecuted,
  getProjectByIdForUpdate,
  getTaskAllPredecessors,
  getTaskByIdForUpdate,
  getTaskProjectBudget,
  insertProject,
  insertTask,
  getAuditActionId,
  logAction,
  markExecuted,
  updateProject,
  refreshGoals,
  updateTask,
};
//------provide smaple data and actions for tests
export const userId = "00000000-0000-4000-8000-000000000001";
export const projectId = "00000000-0000-4000-8000-000000000002";
export const taskId = "00000000-0000-4000-8000-000000000003";
export const testAuditActionIds: Record<string, number> = {
  "user log in": 2,
  "user log out": 1,
  "project sign in": 3,
  "project sign out": 4,
  "project completed": 5,
  "task completed": 6,
  "task created": 11,
  "task updated": 12,
  "project updated": 74,
  "popup - unavailable task": 7,
};
export const task = {
  task_id: taskId,
  task_name: "Test task",
  description: "",
  project: projectId,
  cost: 10,
  value: 5,
  steps: 1,
  position: 1,
  executed: false,
  predecessor_ids: [],
};
const updatedProject = { project_id: projectId, budget: 90, value: 5 };

const database = new Kysely<Database>({
  dialect: {
    createDriver: () => new DummyDriver(), //fake connect to a db
    createAdapter: () => new PostgresAdapter(),
    createQueryCompiler: () => new PostgresQueryCompiler(),
    createIntrospector: (db) => new PostgresIntrospector(db),
  },
});

export const app = new Koa();
app.context.database = database;
app.context.jwt = createJwtService(
  "controller-test-secret-12345678901234567890",
);
const testToken = app.context.jwt.createToken(userId);
app.use(errorHandler);
app.use(bodyParser());
app.use(async (ctx, next) => {
  ctx.request.headers.cookie = `${AUTH_COOKIE}=${testToken}`;
  await next();
});
app.use(projectsRouter.routes());
app.use(tasksRouter.routes());

export function resetControllerMocks() {
  vi.resetAllMocks();
  vi.mocked(getAuditActionId).mockImplementation(async (_db, actionName) => {
    const actionId = testAuditActionIds[actionName];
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
  vi.mocked(getProjectBoardTasks).mockResolvedValue([task]);
  vi.mocked(getProjectTaskPredecessors).mockResolvedValue([]);
  vi.mocked(getProjectById).mockResolvedValue({
    ...updatedProject,
    completed: false,
    name: "Project",
    description: "",
    goals: null,
    goals_met: null,
  });
  vi.mocked(getProjectByIdForUpdate).mockResolvedValue({
    ...updatedProject,
    completed: false,
    name: "Project",
    description: "",
    goals: null,
    goals_met: null,
  });
  vi.mocked(spendBudgetOnTask).mockResolvedValue(updatedProject);
  vi.mocked(areAllProjectTasksExecuted).mockResolvedValue(false);
}
