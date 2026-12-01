export default function RoadmapPage() {
  return (
    <div
      style={{
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        padding: '32px',
        fontFamily: 'Arial, sans-serif',
        color: '#334155',
      }}
    >
      <h1 style={{ marginBottom: '8px' }}>Strength Coach Roadmap</h1>

      <p style={{ color: '#64748b', marginBottom: '32px' }}>
        Build today. Better athletes tomorrow.
      </p>

      {/* Current Phase */}
      <div
        style={{
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '700px',
          marginBottom: '20px',
        }}
      >
        <h2>Current Phase</h2>

        <p>
          <strong>V1.99 Closed Alpha</strong>
        </p>

        <p>Build the core athlete app and test with 2-5 users.</p>

        <p>60% Complete</p>

        <div
          style={{
            width: '100%',
            height: '12px',
            backgroundColor: '#e2e8f0',
            borderRadius: '999px',
          }}
        >
          <div
            style={{
              width: '60%',
              height: '100%',
              backgroundColor: '#64748b',
              borderRadius: '999px',
            }}
          />
        </div>
      </div>

      {/* Current Focus */}
      <div
        style={{
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '700px',
          marginBottom: '20px',
        }}
      >
        <h2>Current Focus</h2>

        <p>🟡 Database Schema</p>
        <p>🟡 Authentication</p>
        <p>🟡 Athlete Profiles</p>

        <hr />

        <p>⬜ Workout Logging</p>
        <p>⬜ Lift Tracking</p>
        <p>⬜ Dashboard Analytics</p>
      </div>

      {/* V1 Checklist */}
      <div
        style={{
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '700px',
          marginBottom: '20px',
        }}
      >
        <h2>V1 Checklist</h2>

        <p>✅ GitHub Setup</p>
        <p>✅ Repository Created</p>
        <p>✅ VS Code Environment</p>
        <p>✅ Supabase Connected</p>

        <p>🟡 Database Schema</p>
        <p>🟡 Authentication</p>

        <p>⬜ Athlete Profiles</p>
        <p>⬜ Workout Logging</p>
        <p>⬜ Lift Tracking</p>
        <p>⬜ Dashboard</p>
        <p>⬜ Closed Alpha Testing</p>
      </div>

      {/* Roadmap */}
      <div
        style={{
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '700px',
          marginBottom: '20px',
        }}
      >
        <h2>Roadmap Overview</h2>

        <p>🟦 V1 Athlete App - 60%</p>
        <p>⬜ V2 Digital Coach</p>
        <p>⬜ V3 Public Launch</p>
        <p>⬜ V4 Premium AI Coach</p>
        <p>⬜ V5 Coach Platform</p>
        <p>⬜ V6 Parent Platform</p>
      </div>

      {/* Milestone */}
      <div
        style={{
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '700px',
        }}
      >
        <h2>Next Milestone</h2>

        <p>
          <strong>V1.99 Closed Alpha</strong>
        </p>

        <p>Target Users: Josh + 2-5 testers</p>

        <p>Target Date: January 2027</p>
      </div>
    </div>
  )
}