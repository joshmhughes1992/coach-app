import { CURRENT_STEP, roadmapGroups } from "../data/roadmapData";

const allSteps = roadmapGroups.flatMap(group => group.steps);

export const currentStepIndex = allSteps.findIndex(
  step => step.id === CURRENT_STEP
);

export const currentStep = allSteps[currentStepIndex];

export const nextStep = allSteps[currentStepIndex + 1];

export const completedSteps = currentStepIndex;

export const totalSteps = allSteps.length;

export const remainingSteps = totalSteps - completedSteps;

export const progressPercentage = Math.round(
  (completedSteps / totalSteps) * 100
);

export const currentGroup =
  roadmapGroups.find(group =>
    group.steps.some(
      step => step.id === CURRENT_STEP
    )
  );

  export const currentMilestone =
  currentGroup?.milestone;
  