import './RoadmapPage.css'
import { roadmapGroups } from "../data/roadmapData";
export default function RoadmapPage() {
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
                                <h2>Current Phase</h2>
                                <span>V1.99 Closed Alpha</span>
                            </div>

                            <h3>Athlete App</h3>

                            <p>
                                Build the core athlete platform and
                                prepare for closed alpha testing.
                            </p>

                            <div className="progress-background">
                                <div
                                    className="progress-fill"
                                    style={{ width: '60%' }}
                                />
                            </div>

                            <div className="metrics-row">
                                <div className="metric-box">
                                    <strong>6</strong>
                                    <span>Completed</span>
                                </div>

                                <div className="metric-box">
                                    <strong>4</strong>
                                    <span>In Progress</span>
                                </div>

                                <div className="metric-box">
                                    <strong>6</strong>
                                    <span>Remaining</span>
                                </div>
                            </div>
                        </div>

                        <div className="card checklist-card">
                            <div className="card-header">
                                <h2>Development Path</h2>
                                <span>16 Items</span>
                            </div>
                            <p>{roadmapGroups[0].title}</p>

                            <p>
                                {roadmapGroups[0].steps.map(step => (
                                    <p key={step.id}>
                                        {step.id} - {step.title}
                                    </p>
                                ))}
                            </p>

                            {roadmapGroups.map(group => (
                                <div key={group.id}>
                                    <p>{group.title}</p>

                                    {group.steps.map(step => (
                                        <p key={step.id}>
                                            {step.id} - {step.title}
                                        </p>
                                    ))}
                                </div>
                            ))}


                            <ul className="checklist">
                                <li>✅ GitHub Setup</li>
                                <li>✅ Repository Created</li>
                                <li>✅ VS Code Environment</li>
                                <li>✅ Supabase Connected</li>
                                <li>✅ Initial Database Schema</li>
                                <li>✅ Authentication</li>

                                <li>🟡 Athlete Profiles</li>
                                <li>🟡 Dashboard Structure</li>

                                <li>⬜ Workout Logging</li>
                                <li>⬜ Lift Tracking</li>
                                <li>⬜ Analytics</li>
                                <li>⬜ Testing</li>
                                <li>⬜ Bug Fixes</li>
                                <li>⬜ Release Criteria</li>
                                <li>⬜ Alpha Release</li>
                            </ul>
                        </div>
                    </div>

                    <div className="right-column">
                        <div className="card">
                            <h2>Roadmap Overview</h2>

                            <div className="roadmap-item">
                                <span>V1 Athlete App</span>
                                <strong>60%</strong>
                            </div>

                            <div className="roadmap-item">
                                <span>V2 Digital Coach</span>
                                <strong>0%</strong>
                            </div>

                            <div className="roadmap-item">
                                <span>V3 Public Launch</span>
                                <strong>0%</strong>
                            </div>

                            <div className="roadmap-item">
                                <span>V4 Premium AI</span>
                                <strong>0%</strong>
                            </div>

                            <div className="roadmap-item">
                                <span>V5 Coach Platform</span>
                                <strong>0%</strong>
                            </div>

                            <div className="roadmap-item">
                                <span>V6 Parent Platform</span>
                                <strong>0%</strong>
                            </div>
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