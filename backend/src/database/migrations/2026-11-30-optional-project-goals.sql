ALTER TABLE public.project_goals
  ALTER COLUMN cost DROP NOT NULL,
  ALTER COLUMN steps DROP NOT NULL;

ALTER TABLE public.project_goals
  DROP CONSTRAINT IF EXISTS project_goals_at_least_one_goal,
  ADD CONSTRAINT project_goals_at_least_one_goal
    CHECK (cost IS NOT NULL OR steps IS NOT NULL);
