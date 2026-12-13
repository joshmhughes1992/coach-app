import {
  CURRENT_STEP,
  developmentProgressGroups,
} from "../data/developmentProgressData";

export const allSteps =
  developmentProgressGroups.flatMap(group => group.steps);

export const currentStepIndex =
  allSteps.findIndex(
    step => step.id === CURRENT_STEP
  );

if (currentStepIndex === -1) {
  throw new Error(
    `Current development progress step "${CURRENT_STEP}" was not found.`
  );
}

export const currentStep =
  allSteps[currentStepIndex];

export const nextStep =
  allSteps[currentStepIndex + 1];

const TIMELINE_BLOCK_SIZE = 5

const currentTimelineBlockStart =
  Math.floor(
    currentStepIndex / TIMELINE_BLOCK_SIZE
  ) * TIMELINE_BLOCK_SIZE

const rollingTimelineStartIndex =
  Math.max(
    0,
    currentTimelineBlockStart - 1
  )

const rollingTimelineEndIndex =
  currentTimelineBlockStart +
  TIMELINE_BLOCK_SIZE

export const rollingTimelineSteps =
  allSteps.slice(
    rollingTimelineStartIndex,
    rollingTimelineEndIndex
  )

const foundCurrentGroup =
  developmentProgressGroups.find((group) =>
    group.steps.some(
      (step) => step.id === CURRENT_STEP
    )
  )

if (!foundCurrentGroup) {
  throw new Error(
    `No development progress group contains "${CURRENT_STEP}".`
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
