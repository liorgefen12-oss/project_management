import { MAX_INTEGER } from "../handlers/validateFormFields";
import type { ValidationError } from "../API/ErrorClasses";

type ProjectGoalsFieldsProps = {
  // Kept as strings so the fields can be left empty (= no goals)
  costGoal: string;
  stepsGoal: string;
  onCostGoalChange: (value: string) => void;
  onStepsGoalChange: (value: string) => void;
  costError: ValidationError | null;
  stepsError: ValidationError | null;
};

// Each goal is optional and can be set independently.
export default function ProjectGoalsFields({
  costGoal,
  stepsGoal,
  onCostGoalChange,
  onStepsGoalChange,
  costError,
  stepsError,
}: ProjectGoalsFieldsProps) {
  return (
    <>
      <label className="field">
        <span className="field__label">Cost goal (optional)</span>
        <input
          className="field__input"
          type="number"
          min={0}
          max={MAX_INTEGER}
          step={1}
          value={costGoal}
          onChange={(e) => onCostGoalChange(e.target.value)}
          aria-invalid={!!costError}
        />
        {costError && (
          <span role="alert" className="alert">
            {costError.message}
          </span>
        )}
      </label>
      <label className="field">
        <span className="field__label">Steps goal (optional)</span>
        <input
          className="field__input"
          type="number"
          min={0}
          max={MAX_INTEGER}
          step={1}
          value={stepsGoal}
          onChange={(e) => onStepsGoalChange(e.target.value)}
          aria-invalid={!!stepsError}
        />
        {stepsError && (
          <span role="alert" className="alert">
            {stepsError.message}
          </span>
        )}
      </label>
    </>
  );
}
