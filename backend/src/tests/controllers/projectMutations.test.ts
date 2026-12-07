import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProjectProperties } from "../../database/queries/projects/index.js";

//mocks for functions and objects
vi.mock("../../database/queries/audit_logs.js", () => ({
  getAuditActionId: vi.fn(),
  logAction: vi.fn(),
}));
vi.mock("../../database/queries/projects/index.js");
vi.mock("../../database/queries/tasks/index.js");

import {
  app,
  getProjectByIdForUpdate,
  testAuditActionIds,
  insertProject,
  logAction,
  projectId,
  resetControllerMocks,
  updateProject,
  userId,
} from "./controllerUtilities.js";

describe("controller behavior", () => {
  beforeEach(resetControllerMocks);

  it("returns project properties", async () => {
    const properties = {
      project_id: projectId,
      remaining_budget: 90,
      spent: 10,
      steps: 2,
      executed_count: 1,
      task_count: 2,
    };
    vi.mocked(getProjectProperties).mockResolvedValue(properties);
    const response = await request(app.callback()).get(
      `/projects/${projectId}/properties`,
    );
    expect(response.status).toBe(200);
    expect(response.body).toEqual(properties);
    expect(getProjectProperties).toHaveBeenCalledWith(expect.anything(), projectId);
  });

  it("returns 404 for properties of a missing project", async () => {
    vi.mocked(getProjectProperties).mockResolvedValue(undefined);
    const response = await request(app.callback()).get(
      `/projects/${projectId}/properties`,
    );
    expect(response.status).toBe(404);
  });

  it("uses zero as the initial project value", async () => {
    const newProject = {
      project_id: projectId,
      completed: false,
      name: "New project",
      description: "Project description",
      budget: 10,
      value: 0,
      goals: null,
      goals_met: null,
    };
    vi.mocked(insertProject).mockResolvedValue(newProject);
    const response = await request(app.callback())
      .post("/projects/")
      .send({ name: "New project", description: "Project description", budget: 10 });
    expect(response.status).toBe(201); //created
    expect(insertProject).toHaveBeenCalledWith(expect.anything(), {
      name: "New project",
      description: "Project description",
      budget: 10,
      value: 0,
    });
  });

  it("edits a project and logs a project update", async () => {
    const current = {
      project_id: projectId,
      completed: false,
      name: "Project",
      description: "",
      budget: 100,
      value: 0,
      goals: null,
      goals_met: null,
    };
    vi.mocked(getProjectByIdForUpdate).mockResolvedValue(current);
    vi.mocked(updateProject).mockResolvedValue({ ...current, budget: 150 });

    const budgeted = await request(app.callback())
      .patch(`/projects/${projectId}`)
      .send({ budget: 150 });
    expect(budgeted.status).toBe(200);
    expect(budgeted.body.project.budget).toBe(150);
    expect(logAction).toHaveBeenCalledWith(
      expect.anything(),
      userId,
      testAuditActionIds["project updated"],
      {
        projectId,
      },
    );
  });

  it("rejects empty or non-logical project updates", async () => {
    const empty = await request(app.callback())
      .patch(`/projects/${projectId}`)
      .send({});
    expect(empty.status).toBe(400);
    const valueEdit = await request(app.callback())
      .patch(`/projects/${projectId}`)
      .send({ value: 5 }); //a user cant update project's value - its calculated from the tasks' values
    expect(valueEdit.status).toBe(400);
  });

  it("logs a goals change", async () => {
    const current = {
      project_id: projectId,
      completed: false,
      name: "Project",
      description: "",
      budget: 100,
      value: 0,
      goals: { cost: 50, steps: 5 },
      goals_met: null,
    };
    const goals = { cost: 60, steps: 5 };
    vi.mocked(getProjectByIdForUpdate).mockResolvedValue(current);
    vi.mocked(updateProject).mockResolvedValue({ ...current, goals });

    const response = await request(app.callback())
      .patch(`/projects/${projectId}`)
      .send({ goals });

    expect(response.status).toBe(200);
    expect(logAction).toHaveBeenCalledWith(
      expect.anything(),
      userId,
      testAuditActionIds["project updated"],
      { projectId },
    );
  });

  it("does not log unchanged goals", async () => {
    const current = {
      project_id: projectId,
      completed: false,
      name: "Project",
      description: "",
      budget: 100,
      value: 0,
      goals: { cost: 50, steps: 5 },
      goals_met: null,
    };
    vi.mocked(getProjectByIdForUpdate).mockResolvedValue(current);
    vi.mocked(updateProject).mockResolvedValue(current);

    const response = await request(app.callback())
      .patch(`/projects/${projectId}`)
      .send({ goals: current.goals });

    expect(response.status).toBe(200);
    expect(logAction).not.toHaveBeenCalled();
  });

  it("returns 404 when editing a missing project", async () => {
    vi.mocked(getProjectByIdForUpdate).mockResolvedValue(undefined);
    //project is undefined - missing
    const response = await request(app.callback())
      .patch(`/projects/${projectId}`)
      .send({ budget: 1 });
    //a request is sent about a missing project, invalid
    expect(response.status).toBe(404);
    expect(updateProject).not.toHaveBeenCalled();
  });
});
