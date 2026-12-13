import './DevelopmentProgressPage.css'
import {
    allSteps,
    currentGroup,
    currentStep,
    currentStepIndex,
    nextStep,
    progressPercentage,
    completedSteps,
    remainingSteps,
    rollingTimelineSteps,
} from "../utils/developmentProgress";
import {
    advanceCurrentStep,
    undoCurrentStep,
    resetCurrentStep,
    releaseTargets,
} from "../data/developmentProgressData"

import type { StepStatus } from "../data/developmentProgressData";

export default function DevelopmentProgressPage() {
    const finalGroupStep =
        currentGroup.steps[currentGroup.steps.length - 1];
    const getRoadmapPosition = (identifier: string) => {
        const governanceMatch = identifier.match(/^G(\d+)\.(\d+)$/)
        if (governanceMatch) {
            return [
                0,
                Number(governanceMatch[1]),
                Number(governanceMatch[2]),
            ]
        }

        const versionMatch = identifier.match(/^V(\d+)\.(\d+)\.(\d+)$/)
        if (!versionMatch) {
            return [-1]
        }

        return [
            1,
            Number(versionMatch[1]),
            Number(versionMatch[2]),
            Number(versionMatch[3]),
        ]
    }
    const compareRoadmapPositions = (
        left: string,
        right: string,
    ) => {
        const leftPosition = getRoadmapPosition(left)
        const rightPosition = getRoadmapPosition(right)

        for (
            let index = 0;
            index < Math.max(
                leftPosition.length,
                rightPosition.length,
            );
            index++
        ) {
            const difference =
                (leftPosition[index] ?? 0) -
                (rightPosition[index] ?? 0)

            if (difference !== 0) {
                return difference
            }
        }

        return 0
    }
    const currentMajorMatch =
        currentGroup.title.match(/^(G\d+\.\d+|V\d+\.\d+\.\d+)/)
    const currentMajorId =
        currentMajorMatch?.[1] ?? currentStep.id

    const landmarkReleaseIds = [
        "G1.0",
        "V1.0.0",
        "V2.0.0",
        "V3.0.0",
        "V4.0.0",
        "V5.0.0",
        "V6.0.0",
    ]

    const reachedLandmarkIds = landmarkReleaseIds.filter(
        (landmarkId) =>
            compareRoadmapPositions(
                landmarkId,
                currentMajorId,
            ) <= 0
    )

    const currentGenerationMatch =
        currentMajorId.match(/^V(\d+)\./)
    const currentGeneration =
        currentGenerationMatch?.[1]

    const sameGenerationReleaseIds = currentGeneration
        ? releaseTargets
            .filter((target) => {
                const targetGeneration =
                    target.id.match(/^V(\d+)\./)?.[1]

                return (
                    targetGeneration === currentGeneration &&
                    compareRoadmapPositions(
                        target.id,
                        currentMajorId,
                    ) >= 0
                )
            })
            .map((target) => target.id)
        : []

    const nextLandmarkId = landmarkReleaseIds.find(
        (landmarkId) =>
            compareRoadmapPositions(
                landmarkId,
                currentMajorId,
            ) > 0
    )

    const nextReleaseId =
        releaseTargets.find(
            (target) =>
                compareRoadmapPositions(
                    target.id,
                    currentMajorId,
                ) > 0
        )?.id

    const nextJourneyReleaseId =
        currentMajorId.startsWith("G")
            ? nextReleaseId
            : nextLandmarkId ?? nextReleaseId

    const rollingReleaseIds = [
        ...reachedLandmarkIds,
        currentMajorId,
        ...sameGenerationReleaseIds,
        nextJourneyReleaseId,
    ].filter((releaseId, index, releaseIds): releaseId is string =>
        Boolean(releaseId) &&
        releaseIds.indexOf(releaseId) === index
    )

    rollingReleaseIds.sort((left, right) =>
        compareRoadmapPositions(left, right)
    )

    const targetReleaseId =
        rollingReleaseIds.find(
            (releaseId) =>
                compareRoadmapPositions(
                    releaseId,
                    currentMajorId,
                ) > 0
        )

    return (
        <div className="development-progress-page development-progress-layout">
            <aside className="sidebar">
                <div className="logo-placeholder">
                    LOGO
                </div>

                <div className="nav-item active">🗺️</div>
                <div className="nav-item">✅</div>
                <div className="nav-item">📚</div>
                <div className="nav-item">⚙️</div>
            </aside>

            <main className="content">
                <div className="page-header">
                    <div>
                        <h1>Development Progress</h1>
                        <p>Strength Coach Founder Dashboard</p>
                    </div>

                    <div className="avatar">JS</div>
                </div>
<div className="content-layout">
  <div className="card current-progress-card">
    <div className="card-header">
      <h2>Current Progress</h2>
    </div>

    <h3>{currentGroup.title}</h3>

    <p className="phase-subtitle">
      Through {finalGroupStep?.id}
    </p>

    <div className="progress-background">
      <div
        className="progress-fill"
        style={{ width: `${progressPercentage}%` }}
      />
    </div>

    <div className="metrics-row">
      <div className="metric-box">
        <strong>{completedSteps}</strong>
        <span>Completed</span>
      </div>

      <div className="metric-box">
        <strong>{progressPercentage}%</strong>
        <span>Progress</span>
      </div>

      <div className="metric-box">
        <strong>{remainingSteps}</strong>
        <span>Remaining</span>
      </div>
    </div>
  </div>

  <div className="dashboard-lower-grid">
<div className="card active-work-card">
      <h2>Active Work</h2>

      <h3>
        {currentStep.id} - {currentStep.title}
      </h3>

      <p className="step-description">
        {currentStep.description}
      </p>

      <div className="step-controls">
        <button
          type="button"
          className="advance-step-button"
          onClick={advanceCurrentStep}
          disabled={!nextStep}
        >
          Complete Step & Continue
        </button>

        <button
          type="button"
          className="undo-step-button"
          onClick={undoCurrentStep}
          disabled={currentStepIndex === 0}
        >
          Undo Last Step
        </button>

        <button
          type="button"
          className="reset-step-button"
          onClick={resetCurrentStep}
        >
          Reset Progress
        </button>
      </div>

      <div className="up-next-section">
        <h3>Up Next</h3>

        {nextStep ? (
          <>
            <p>
              {nextStep.id} - {nextStep.title}
            </p>

            <p className="step-description">
              {nextStep.description}
            </p>
          </>
        ) : (
          <p className="step-description">
            Development progress is complete.
          </p>
        )}
      </div>
    </div>

    <div className="card pathway-progress-card">
      <div className="card-header">
        <h2>Pathway Progress</h2>
        <span>
          {rollingTimelineSteps.length}-Step View
        </span>
      </div>

      <div className="pathway-timeline">
        {rollingTimelineSteps.map((step, index) => {
          const stepIndex = allSteps.findIndex(
            (progressStep) =>
              progressStep.id === step.id
          )

          let status: StepStatus = "upcoming"

          if (stepIndex < currentStepIndex) {
            status = "complete"
          }

          if (stepIndex === currentStepIndex) {
            status = "active"
          }

          return (
            <div
              key={step.id}
              className="timeline-item"
            >
              <div className="timeline-marker">
                <div
                  className={`timeline-dot ${status}`}
                />

                {index !==
                  rollingTimelineSteps.length - 1 && (
                  <div className="timeline-line" />
                )}
              </div>

              <div
                className={`timeline-content ${status}`}
              >
                {step.id} - {step.title}
              </div>
            </div>
          )
        })}
      </div>
    </div>
    
    <div className="card release-journey-card">
      <div className="card-header">
        <h2>Release Journey</h2>
      </div>

      {rollingReleaseIds.map((releaseId) => {
        const isCurrent =
          releaseId === currentMajorId

        const isComplete =
          landmarkReleaseIds.includes(releaseId) &&
          compareRoadmapPositions(
            releaseId,
            currentMajorId,
          ) < 0

        const isTarget =
          releaseId === targetReleaseId

        const status = isCurrent
          ? "In Progress"
          : isComplete
            ? "Complete"
            : isTarget
              ? "Target"
              : "Planned"

        const releaseTitle =
          releaseId === "G1.0"
            ? "G1.0 Governance Realignment"
            : releaseTargets.find(
                (target) =>
                  target.id === releaseId
              )?.title

        if (!releaseTitle) {
          return null
        }

        return (
          <div
            key={releaseId}
            className={`development-progress-item ${
              isCurrent ? "active" : ""
            }${isTarget ? " target" : ""}`}
          >
            <span>
              {releaseTitle}
            </span>

            <strong>{status}</strong>
          </div>
        )
      })}
    </div>
  </div>
</div>           </main>
        </div>
    )
}