import './RoadmapPage.css'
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
} from "../utils/roadmap";
import {
    advanceCurrentStep,
    undoCurrentStep,
    resetCurrentStep,
    roadmapGroups,
    releaseTargets,
} from "../data/roadmapData"

import type { StepStatus } from "../data/roadmapData";

export default function RoadmapPage() {
    const finalGroupStep =
        currentGroup.steps[currentGroup.steps.length - 1];
    const getVersionNumber = (version: string) => {
        const match = version.match(/^V(\d+)\.(\d+)$/)

        if (!match) {
            return 0
        }

        const majorVersion = Number(match[1])
        const minorVersion = Number(match[2])

        return majorVersion * 1000 + minorVersion
    }
    const currentVersionNumber = getVersionNumber(currentStep.id)

    const nextReleaseTarget =
        releaseTargets.find(
            (target) =>
                getVersionNumber(target.id) >= currentVersionNumber
        ) ?? releaseTargets[releaseTargets.length - 1]

    const activeGroupIndex = roadmapGroups.findIndex(
        (group) => group.id === currentGroup.id
    )

    const targetVersionNumber = getVersionNumber(nextReleaseTarget.id)

    const rollingReleaseGroups = roadmapGroups.filter((group, index) => {
        const groupVersionNumber = getVersionNumber(group.milestone)

        const isPreviousGroup = index === activeGroupIndex - 1
        const isCurrentOrLaterGroup = index >= activeGroupIndex
        const isBeforeOrAtTarget =
            groupVersionNumber < targetVersionNumber

        return (
            isPreviousGroup ||
            (isCurrentOrLaterGroup && isBeforeOrAtTarget)
        )
    })

    return (
        <div className="roadmap-layout">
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
                        <h1>Development Roadmap</h1>
                        <p>Strength Coach Founder Dashboard</p>
                    </div>

                    <div className="avatar">JS</div>
                </div>

                <div className="content-layout">
                    <div className="main-column">
                        <div className="card">
                            <div className="card-header">
                                <h2>Current Milestone</h2>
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

                        <div className="card checklist-card">
                            <div className="card-header">
                                <h2>Pathway Progress</h2>
                                <span>{rollingTimelineSteps.length}-Step View</span>
                            </div>
                            <div className="development-path-layout">

                                <div className="development-path-left">

                                    {rollingTimelineSteps.map((step, index) => {
                                        const stepIndex = allSteps.findIndex(
                                            roadmapStep => roadmapStep.id === step.id
                                        );

                                        let status: StepStatus = "upcoming";

                                        if (stepIndex < currentStepIndex) {
                                            status = "complete";
                                        }

                                        if (stepIndex === currentStepIndex) {
                                            status = "active";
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

                                                    {index !== rollingTimelineSteps.length - 1 && (
                                                        <div className="timeline-line" />
                                                    )}
                                                </div>

                                                <div
                                                    className={`timeline-content ${status}`}
                                                >
                                                    {step.id} - {step.title}
                                                </div>
                                            </div>
                                        );
                                    })}

                                </div>

                                <div className="development-path-right">
                                    <h3>Active Work</h3>
                                    <p>
                                        {currentStep.id} - {currentStep.title}
                                    </p>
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

                                    <h3>Up Next</h3>
                                    <p>
                                        {nextStep?.id} - {nextStep?.title}
                                    </p>
                                    <p className="step-description">
                                        {nextStep?.description}
                                    </p>
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="right-column">
                        <div className="card">
                            <div className="card-header">
                                <h2>Release Journey</h2>
                            </div>

                            {rollingReleaseGroups.map((group) => {
                                const groupIndex = roadmapGroups.findIndex(
                                    (roadmapGroup) => roadmapGroup.id === group.id
                                )

                                const isComplete = groupIndex < activeGroupIndex
                                const isActive = groupIndex === activeGroupIndex
                                const isNext = groupIndex === activeGroupIndex + 1

                                const status = isComplete
                                    ? "Complete"
                                    : isActive
                                        ? "In Progress"
                                        : isNext
                                            ? "Next"
                                            : "Planned"

                                return (
                                    <div
                                        key={group.id}
                                        className={`roadmap-item ${isActive ? "active" : ""}`}
                                    >
                                        <span>
                                            {group.milestone} – {group.title}
                                        </span>

                                        <strong>{status}</strong>
                                    </div>
                                )
                            })}

                            {nextReleaseTarget && (
                                <div className="roadmap-item target">
                                    <span>
                                        {nextReleaseTarget.id} – {nextReleaseTarget.title}
                                    </span>

                                    <strong>Target</strong>
                                </div>
                            )}
                        </div>
                        <div className="card">
                            <h2>Next Milestone</h2>

                            <h3>V1.99 Personal Alpha</h3>

                            <p>
                                Target users:
                                <br />
                                Josh + 2-5 Testers
                            </p>

                            <p>
                                Target date:
                                <br />
                                31 Jan 2027
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}