import type { ProjectGoals } from "../API/types";

// Pulls { steps, cost } out of a project's `goals` field.
// Returns null when goals are missing or malformed, so callers can just hide them.
export function getProjectGoals(goals: unknown): ProjectGoals | null {
  if (typeof goals !== "object" || goals === null) return null;
  const { steps, cost } = goals as Record<string, unknown>;
  if (
    (steps !== null && typeof steps !== "number") ||
    (cost !== null && typeof cost !== "number") ||
    (steps === null && cost === null)
  ) return null;
  return { steps: steps as number | null, cost: cost as number | null };
}

// Form inputs -> goals: both empty means "no goals"; either can be set alone.
export function goalsFromInputs(cost: string, steps: string): ProjectGoals | null {
  if (cost === "" && steps === "") return null;
  return {
    cost: cost === "" ? null : Number(cost),
    steps: steps === "" ? null : Number(steps),
  };
}
