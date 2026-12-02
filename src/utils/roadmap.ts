import {
  CURRENT_STEP,
  roadmapGroups,
} from "../data/roadmapData";

export const allSteps =
  roadmapGroups.flatMap(group => group.steps);

export const currentStepIndex =
  allSteps.findIndex(
    step => step.id === CURRENT_STEP
  );

if (currentStepIndex === -1) {
  throw new Error(
    `Current roadmap step "${CURRENT_STEP}" was not found.`
  );
}

export const currentStep =
  allSteps[currentStepIndex];

export const nextStep =
  allSteps[currentStepIndex + 1];

const ROLLING_UPCOMING_COUNT = 6;

const rollingTimelineStartIndex =
  Math.max(
    0,
    currentStepIndex - 1
  );

const rollingTimelineEndIndex =
  currentStepIndex +
  ROLLING_UPCOMING_COUNT +
  1;

export const rollingTimelineSteps =
  allSteps.slice(
    rollingTimelineStartIndex,
    rollingTimelineEndIndex
  );

const foundCurrentGroup =
  roadmapGroups.find((group) =>
    group.steps.some(
      (step) => step.id === CURRENT_STEP
    )
  )

if (!foundCurrentGroup) {
  throw new Error(
    `No roadmap group contains "${CURRENT_STEP}".`
  )
}

export const currentGroup =
  foundCurrentGroup

const currentGroupStartIndex =
  allSteps.findIndex(
    (step) =>
      step.id === currentGroup.steps[0].id
  )

const currentMilestoneIndex =
  allSteps.findIndex(
    (step) =>
      step.id === currentGroup.milestone
  )

if (
  currentGroupStartIndex === -1 ||
  currentMilestoneIndex === -1
) {
  throw new Error(
    `Could not calculate progress for "${currentGroup.title}".`
  )
}

export const milestoneSteps =
  allSteps.slice(
    currentGroupStartIndex,
    currentMilestoneIndex + 1
  )

export const completedSteps =
  currentStepIndex - currentGroupStartIndex

export const totalSteps =
  milestoneSteps.length

export const remainingSteps =
  totalSteps - completedSteps

export const progressPercentage =
  totalSteps > 0
    ? Math.round(
      (completedSteps / totalSteps) * 100
    )
    : 0
