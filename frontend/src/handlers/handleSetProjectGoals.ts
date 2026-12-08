import type { ProjectGoals } from "../API/types";

// Pulls { steps, cost } out of a project's `goals` field.
// Returns null when goals are missing or malformed, so callers can just hide them.
export function getProjectGoals(goals: unknown): ProjectGoals | null {
  if (typeof goals !== "object" || goals === null) return null;
  const { steps, cost } = goals as Record<string, unknown>;
  if (
    (steps !== null && typeof steps !== "number") ||
    (cost !== null && typeof cost !== "number")
  ) return null;
  return { steps: steps as number | null, cost: cost as number | null };
}

// Form inputs -> goals: both empty means "no goals"; either can be set alone.
export function goalsFromInputs(cost: string, steps: string): ProjectGoals {
  return {
    cost: cost === "" ? null : Number(cost),
    steps: steps === "" ? null : Number(steps),
  };
}

// True when at least one goal (steps or cost) is set.
export function hasGoals(goals: ProjectGoals | null): goals is ProjectGoals {
  return goals !== null && (goals.steps !== null || goals.cost !== null);
}

// Readable sentence for the project's goals, or null when there are none.
export function describeGoals(goals: ProjectGoals | null): string | null {
  if (!hasGoals(goals)) return null;
  const parts: string[] = [];
  if (goals.steps !== null) parts.push(`in under ${goals.steps} steps`);
  if (goals.cost !== null) parts.push(`with under ${goals.cost}$ spent`);
  return `Goal - complete the project ${parts.join(" and ")}.`;
}

interface GoalsMetInput {
  loading: boolean; // completion status is still being fetched
  completionAvailable: boolean; // completion status arrived
  completed: boolean;
  goalsMet: boolean | null; // null = the project has no goals
}

// Answer for "goals met?" - goals can only be judged once the project is completed.
export function getGoalsMetStatus({
  loading,
  completionAvailable,
  completed,
  goalsMet,
}: GoalsMetInput): string {
  if (loading) return "Checking...";
  if (!completionAvailable) return "Completion status unavailable";
  if (!completed) return "project isn't completed yet";
  if (goalsMet === null) return "not set";
  return goalsMet ? "Yes" : "No";
}
