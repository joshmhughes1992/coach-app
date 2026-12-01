import './RoadmapPage.css'

export default function RoadmapPage() {
  return (
    <div className="roadmap-layout">
      <aside className="sidebar">
        <div className="logo-placeholder">
          LOGO
        </div>

        <div className="nav-item active">
          🏠 Roadmap
        </div>

        <div className="nav-item">
          ✅ Tasks
        </div>

        <div className="nav-item">
          📝 Notes
        </div>

        <div className="nav-item">
          📚 Resources
        </div>

        <div className="nav-item">
          ⚙ Settings
        </div>

        <div className="sidebar-footer">
          <p>Train Better.</p>
          <p>Build Further.</p>
        </div>
      </aside>

      <main className="content">
        <div className="page-header">
          <div>
            <h1>Development Roadmap</h1>
            <p>A simpler, stronger way to build.</p>
          </div>

          <div className="avatar">JS</div>
        </div>

        <div className="dashboard-grid">
          {/* TOP ROW */}

          <div className="top-grid">
            {/* CURRENT PHASE */}

            <div className="card">
              <div className="card-header">
                <h2>Current Phase</h2>

                <span className="card-link">
                  View all phases →
                </span>
              </div>

              <div className="phase-row">
                <div className="circle">V1</div>

                <div>
                  <h3>
                    Athlete App (Closed Alpha)
                  </h3>

                  <p>
                    Build the core athlete app and
                    get it into the hands of trusted
                    testers.
                  </p>
                </div>
              </div>

              <div className="progress-background">
                <div
                  className="progress-fill"
                  style={{ width: '60%' }}
                />
              </div>

              <div className="stats-row">
                <div>
                  <strong>6</strong>
                  <p>Completed</p>
                </div>

                <div>
                  <strong>4</strong>
                  <p>In Progress</p>
                </div>

                <div>
                  <strong>6</strong>
                  <p>Not Started</p>
                </div>
              </div>
            </div>

            {/* ROADMAP OVERVIEW */}

            <div className="card">
              <h2>Roadmap Overview</h2>

              {[
                ['V1', 'Athlete App', 60],
                ['V2', 'Digital Coach', 0],
                ['V3', 'Public Launch', 0],
                ['V4', 'Premium AI Coach', 0],
                ['V5', 'Coach Platform', 0],
                ['V6', 'Parent Platform', 0],
              ].map(([phase, title, progress]) => (
                <div
                  className="roadmap-item"
                  key={phase}
                >
                  <div className="roadmap-circle">
                    {phase}
                  </div>

                  <div className="roadmap-content">
                    <div className="roadmap-title">
                      {title}
                    </div>

                    <div className="progress-background small">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  <strong>
                    {progress}%
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM ROW */}

          <div className="middle-grid">
            {/* CHECKLIST */}

            <div className="card checklist-card">
              <div className="card-header">
                <h2>V1 Checklist</h2>

                <span className="card-link">
                  View all tasks →
                </span>
              </div>

              <ul className="checklist">
                <li>
                  ✅ Set up GitHub repository
                </li>

                <li>
                  ✅ Configure development environment
                </li>

                <li>
                  ✅ Connect to Supabase
                </li>

                <li>
                  ✅ Design initial database schema
                </li>

                <li>
                  ✅ Create authentication
                </li>

                <li>
                  ✅ Set up basic project structure
                </li>

                <li>
                  🟡 Build athlete profile system
                </li>

                <li>
                  ⬜ Build workout logging
                </li>

                <li>
                  ⬜ Build lift tracking
                </li>

                <li>
                  ⬜ Create dashboard
                </li>

                <li>
                  ⬜ Test with internal users
                </li>

                <li>
                  ⬜ Fix bugs and prepare for alpha
                  release
                </li>
              </ul>
            </div>

            {/* RIGHT COLUMN */}

            <div className="right-column">
              <div className="card milestone-card">
                <div className="card-header">
                  <h2>Next Milestone</h2>

                  <span className="card-link">
                    View details →
                  </span>
                </div>

                <h3>V1.99 Closed Alpha</h3>

                <p>
                  First working version in the hands
                  of trusted testers.
                </p>

                <p>
                  <strong>Date:</strong> 31 Jan 2027
                </p>

                <p>
                  <strong>Users:</strong> Josh + 2-5
                  testers
                </p>
              </div>

              <div className="card quote-card">
                <p>
                  "Progress over perfection."
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}