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
import { roadmapGroups } from "../data/roadmapData"

import type { StepStatus } from "../data/roadmapData";

export default function RoadmapPage() {
    const finalGroupStep =
        currentGroup.steps[currentGroup.steps.length - 1];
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
                                                    className={
                                                        status === "active"
                                                            ? "timeline-content active"
                                                            : "timeline-content"
                                                    }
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
                                <h2>Version 1 Release Journey</h2>
                                <span>Closed Alpha</span>
                            </div>

                            {roadmapGroups.map((group) => {
                                const isComplete = group.id === "foundation"
                                const isActive = group.id === "authentication"

                                const status = isComplete
                                    ? "Complete"
                                    : isActive
                                        ? "In Progress"
                                        : "Upcoming"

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
                        </div>
                        <div className="card">
                            <h2>Next Milestone</h2>

                            <h3>V1.99 Closed Alpha</h3>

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

                        <div className="card">
                            <h2>Project Metrics</h2>

                            <div className="metric-list">
                                <div>
                                    Progress <strong>60%</strong>
                                </div>

                                <div>
                                    Completed <strong>6</strong>
                                </div>

                                <div>
                                    Active <strong>4</strong>
                                </div>

                                <div>
                                    Remaining <strong>6</strong>
                                </div>

                                <div>
                                    Release Readiness
                                    <strong>38%</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}