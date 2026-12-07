import { describe, expect, it } from "vitest";
import {
  areAllProjectTasksExecuted,
  getProjectById,
  getProjectProperties,
  spendBudgetOnTask,
  updateProject,
} from "../../database/queries/projects/index.js";
import { insertTask, markExecuted } from "../../database/queries/tasks/index.js";
import {
  projectId,
  projectId_empty,
  taskId_1,
  taskId_other,
  useQueryDatabase,
} from "./testDatabase.js";

describe.skipIf(!process.env.TEST_DATABASE_URL)("project completion", () => {
  const getDatabase = useQueryDatabase();

  it("returns zero task totals for an empty project and no result for a missing project", async () => {
    const database = getDatabase();
    expect(await getProjectProperties(database, projectId_empty)).toEqual({
      project_id: projectId_empty,
      remaining_budget: 100,
      spent: 0,
      steps: 0,
      executed_count: 0,
      task_count: 0,
    });
    expect(
      await getProjectProperties(database, "00000000-0000-4000-8000-000000000099"),
    ).toBeUndefined();
  });

  it("totals only executed tasks and returns the stored remaining budget", async () => {
    const database = getDatabase();
    await database
      .updateTable("public.tasks")
      .set({ executed: true, steps: 2 })
      .where("task_id", "=", taskId_1)
      .execute();
    await markExecuted(database, taskId_other);
    await database
      .updateTable("public.projects")
      .set({ budget: 42 })
      .where("project_id", "=", projectId)
      .execute();

    expect(await getProjectProperties(database, projectId)).toEqual({
      project_id: projectId,
      remaining_budget: 42,
      spent: 4294967294,
      steps: 3,
      executed_count: 2,
      task_count: 3,
    });
  });

  it("reflects execution without subtracting the cost twice", async () => {
    const database = getDatabase();
    const task = await insertTask(database, {
      task_name: "New task",
      description: "",
      project: projectId_empty,
      position: 1,
      cost: 25,
      value: 5,
      steps: 3,
    });

    expect(await getProjectProperties(database, projectId_empty)).toEqual({
      project_id: projectId_empty,
      remaining_budget: 100,
      spent: 0,
      steps: 0,
      executed_count: 0,
      task_count: 1,
    });

    await database.transaction().execute(async (trx) => {
      await spendBudgetOnTask(trx, projectId_empty, task.cost, task.value);
      await markExecuted(trx, task.task_id);
    });
    expect(await getProjectProperties(database, projectId_empty)).toEqual({
      project_id: projectId_empty,
      remaining_budget: 75,
      spent: 25,
      steps: 3,
      executed_count: 1,
      task_count: 1,
    });
  });

  it("completes a project only when it has tasks and they are all executed", async () => {
    const database = getDatabase();

    expect(await areAllProjectTasksExecuted(database, projectId_empty)).toBe(
      false,
    );
    expect(await areAllProjectTasksExecuted(database, projectId)).toBe(false);

    await database
      .updateTable("public.tasks")
      .set({ executed: true })
      .where("project", "=", projectId)
      .execute();

    expect(await areAllProjectTasksExecuted(database, projectId)).toBe(true);
  });

  it.each([
    [{ cost: 31, steps: 7 }, true],
    [{ cost: 30, steps: 7 }, false],
  ])("evaluates completed project goals %j as %j", async (goals, expected) => {
    const database = getDatabase();
    await database
      .updateTable("public.tasks")
      .set({ executed: true, cost: 10, steps: 2 })
      .where("project", "=", projectId)
      .execute();

    const project = await updateProject(database, projectId, { goals });
    expect(project.goals_met).toBe(expected);
    expect((await getProjectById(database, projectId))?.goals_met).toBe(
      expected,
    );
  });

  it("keeps incomplete projects goals' meeting unchecked", async () => {
    const database = getDatabase();
    for (const id of [projectId, projectId_empty]) {
      const project = await updateProject(database, id, {
        goals: { cost: 2_147_483_647, steps: 10 },
      });
      expect(project.goals_met).toBeNull();
    }
  });
});
