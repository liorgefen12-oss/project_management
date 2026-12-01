import type { Insertable, Selectable, Updateable } from "kysely";
import type { Projects, Tasks } from "../db/types.js";

// The Kysely database shape is generated from PostgreSQL and adapted to the
// schema-qualified table names used by queries.
export type { Database } from "./createDB.js";

// API and application shapes built from the generated table definitions.
export type ProjectGoals = { steps: number | null; cost: number | null };

export type Task = Selectable<Tasks>;
export type NewTask = Insertable<Tasks>;
export type TaskUpdate = Updateable<Tasks>;

export type Project = Selectable<Projects> & {
  goals: ProjectGoals | null;
  goals_met: boolean | null;
};

export type NewProject = Insertable<Projects> & {
  goals?: ProjectGoals | null;
};

export type ProjectUpdate = Updateable<Projects> & {
  goals?: ProjectGoals | null;
};
