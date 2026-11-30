type ProjectGoalsFieldsProps = {
  // Kept as strings so the fields can be left empty (= no goals)
  costGoal: string;
  stepsGoal: string;
  onCostGoalChange: (value: string) => void;
  onStepsGoalChange: (value: string) => void;
};

// Each goal is optional and can be set independently.
export default function ProjectGoalsFields({
  costGoal,
  stepsGoal,
  onCostGoalChange,
  onStepsGoalChange,
}: ProjectGoalsFieldsProps) {
  return (
    <>
      <label className="field">
        <span className="field__label">Cost goal (optional)</span>
        <input
          className="field__input"
          type="number"
          min={0}
          step={1}
          value={costGoal}
          onChange={(e) => onCostGoalChange(e.target.value)}
        />
      </label>
      <label className="field">
        <span className="field__label">Steps goal (optional)</span>
        <input
          className="field__input"
          type="number"
          min={0}
          step={1}
          value={stepsGoal}
          onChange={(e) => onStepsGoalChange(e.target.value)}
        />
      </label>
    </>
  );
}
