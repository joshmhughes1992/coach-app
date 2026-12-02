export type StepStatus =
  | "complete"
  | "active"
  | "upcoming";

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
}

export interface RoadmapGroup {
  id: string;
  title: string;
  milestone: string;
  description: string;
  checkpoint: string;
  steps: RoadmapStep[];
}

export const CURRENT_STEP = "V1.011";

export const roadmapGroups: RoadmapGroup[] = [
  {
    id: "foundation",
    title: "Foundation",
    milestone: "V1.010",
    checkpoint: "V1.010",
    description:
      "Establish the project structure, development environment, application shell, data connection, and working practices required to build the Strength Coach application safely.",
    steps: [
      {
        id: "V1.001",
        title: "Project structure",
        description:
          "Create the initial React and TypeScript project structure for the Strength Coach application.",
      },
      {
        id: "V1.002",
        title: "Route configuration",
        description:
          "Configure the main application routes and connect each route to the correct page.",
      },
      {
        id: "V1.003",
        title: "Application layout shell",
        description:
          "Create the shared application layout that holds navigation and page content.",
      },
      {
        id: "V1.004",
        title: "Sidebar navigation",
        description:
          "Build the primary sidebar navigation used to move between application sections.",
      },
      {
        id: "V1.005",
        title: "Dashboard scaffolding",
        description:
          "Create the initial dashboard structure and placeholder cards for future data.",
      },
      {
        id: "V1.006",
        title: "Environment configuration",
        description:
          "Configure the local development environment and required application variables.",
      },
      {
        id: "V1.007",
        title: "Supabase connection",
        description:
          "Connect the application to Supabase and verify that the connection works.",
      },
      {
        id: "V1.008",
        title: "Database schema setup",
        description:
          "Create the initial database tables and relationships required by the application.",
      },
      {
        id: "V1.009",
        title: "Development workflow",
        description:
          "Establish the GitHub, commit, testing, and development workflow for the project.",
      },
      {
        id: "V1.010",
        title: "Foundation checkpoint",
        description:
          "Confirm that the project structure, routes, application shell, Supabase connection, database foundation, and development workflow are stable before authentication development begins.",
      },
    ],
  },

  {
    id: "authentication",
    title: "Authentication",
    milestone: "V1.030",
    checkpoint: "V1.030",
    description:
      "Build and verify the complete account access, session management, profile-routing, privacy, and authentication recovery foundation.",
    steps: [
      {
        id: "V1.011",
        title: "Supabase auth setup",
        description:
          "Configure Supabase Authentication and establish the core authentication flow.",
      },
      {
        id: "V1.012",
        title: "Login page",
        description:
          "Build the login interface and connect it to the Supabase sign-in process.",
      },
      {
        id: "V1.013",
        title: "Signup page",
        description:
          "Build the account registration interface and connect it to Supabase.",
      },
      {
        id: "V1.014",
        title: "Password reset",
        description:
          "Allow users to request and complete a secure password reset.",
      },
      {
        id: "V1.015",
        title: "Protected routes",
        description:
          "Prevent unauthenticated users from accessing protected application pages.",
      },
      {
        id: "V1.016",
        title: "Profile creation flow",
        description:
          "Direct new users through profile creation before they access the main dashboard.",
      },
      {
        id: "V1.017",
        title: "Session persistence",
        description:
          "Restore a valid user session when the application is refreshed or reopened.",
      },
      {
        id: "V1.018",
        title: "Logout flow",
        description:
          "Allow users to end their session securely and return to the correct public page.",
      },
      {
        id: "V1.019",
        title: "Authentication error handling",
        description:
          "Display clear and safe messages when login, signup, or session restoration fails.",
      },
      {
        id: "V1.020",
        title: "Email verification",
        description:
          "Require and confirm email verification where appropriate before granting full account access.",
      },
      {
        id: "V1.021",
        title: "Authentication callback",
        description:
          "Handle authentication callbacks and direct users to the correct page after verification or recovery.",
      },
      {
        id: "V1.022",
        title: "Profile route checks",
        description:
          "Check whether an authenticated user has completed profile setup before selecting the correct destination.",
      },
      {
        id: "V1.023",
        title: "Onboarding route protection",
        description:
          "Ensure only users who still need to complete onboarding are directed to the onboarding flow.",
      },
      {
        id: "V1.024",
        title: "Dashboard route protection",
        description:
          "Ensure only authenticated users with completed profiles can access the main dashboard.",
      },
      {
        id: "V1.025",
        title: "Authentication loading states",
        description:
          "Show clear loading states while authentication and profile checks are being completed.",
      },
      {
        id: "V1.026",
        title: "Authentication retry flow",
        description:
          "Allow failed profile or session checks to be retried without forcing the user to restart the application.",
      },
      {
        id: "V1.027",
        title: "Privacy settings access",
        description:
          "Ensure authenticated users can securely access and manage the available privacy settings.",
      },
      {
        id: "V1.028",
        title: "Authentication security review",
        description:
          "Review authentication routes, session handling, redirects, and user-data access for obvious security weaknesses.",
      },
      {
        id: "V1.029",
        title: "Authentication testing",
        description:
          "Test successful, failed, interrupted, expired, and recovered authentication scenarios.",
      },
      {
        id: "V1.030",
        title: "Authentication checkpoint",
        description:
          "Confirm that login, signup, verification, recovery, protected routes, onboarding, profile routing, session persistence, privacy access, and logout are working before dashboard development continues.",
      },
    ],
  },

  {
    id: "dashboard",
    title: "Dashboard",
    milestone: "V1.060",
    checkpoint: "V1.060",
    description:
      "Build the athlete dashboard and provide a clear, responsive overview of training, recovery, goals, recent activity, and the next useful action.",
    steps: [
      {
        id: "V1.031",
        title: "Dashboard layout",
        description:
          "Create the main athlete dashboard layout and organise its primary sections.",
      },
      {
        id: "V1.032",
        title: "Welcome section",
        description:
          "Add a personalised welcome area that gives the athlete immediate context.",
      },
      {
        id: "V1.033",
        title: "Today's training card",
        description:
          "Show the athlete's current or next planned training session.",
      },
      {
        id: "V1.034",
        title: "Recent activity card",
        description:
          "Display recently completed training sessions and recorded activity.",
      },
      {
        id: "V1.035",
        title: "Readiness summary",
        description:
          "Provide a concise overview of the athlete's current readiness information.",
      },
      {
        id: "V1.036",
        title: "Goals summary",
        description:
          "Show active goals and the athlete's latest progress toward them.",
      },
      {
        id: "V1.037",
        title: "Quick actions",
        description:
          "Provide shortcuts to the most frequently used athlete actions.",
      },
      {
        id: "V1.038",
        title: "Session summary card",
        description:
          "Show a concise summary of the athlete's most recent completed training session.",
      },
      {
        id: "V1.039",
        title: "Strength progress card",
        description:
          "Display a concise indication of recent strength-training progress.",
      },
      {
        id: "V1.040",
        title: "Bodyweight summary card",
        description:
          "Show the latest bodyweight entry and recent trend where bodyweight tracking is enabled.",
      },
      {
        id: "V1.041",
        title: "Goal progress indicators",
        description:
          "Add clear visual indicators showing progress toward active athlete goals.",
      },
      {
        id: "V1.042",
        title: "Training consistency summary",
        description:
          "Show recent training frequency and consistency in a concise dashboard summary.",
      },
      {
        id: "V1.043",
        title: "Upcoming session summary",
        description:
          "Show the next planned training session and the information needed to prepare for it.",
      },
      {
        id: "V1.044",
        title: "Dashboard empty states",
        description:
          "Provide useful guidance when an athlete has no sessions, goals, readiness entries, or progress data.",
      },
      {
        id: "V1.045",
        title: "Dashboard loading states",
        description:
          "Provide consistent loading feedback while dashboard data is being retrieved.",
      },
      {
        id: "V1.046",
        title: "Dashboard error states",
        description:
          "Show clear recovery options when dashboard information cannot be loaded.",
      },
      {
        id: "V1.047",
        title: "Dashboard data queries",
        description:
          "Create the queries required to retrieve the latest dashboard information from Supabase.",
      },
      {
        id: "V1.048",
        title: "Dashboard data refresh",
        description:
          "Refresh affected dashboard information after the athlete records or changes data.",
      },
      {
        id: "V1.049",
        title: "Dashboard navigation links",
        description:
          "Connect dashboard cards and actions to the correct detailed application pages.",
      },
      {
        id: "V1.050",
        title: "Dashboard card consistency",
        description:
          "Standardise card spacing, typography, labels, and interaction patterns across the dashboard.",
      },
      {
        id: "V1.051",
        title: "Dashboard accessibility",
        description:
          "Improve keyboard access, semantic structure, focus behaviour, and assistive-technology support.",
      },
      {
        id: "V1.052",
        title: "Dashboard privacy review",
        description:
          "Confirm that dashboard cards display only information appropriate for the signed-in user and account mode.",
      },
      {
        id: "V1.053",
        title: "Small-screen layout",
        description:
          "Adapt the dashboard layout for phones and other narrow displays.",
      },
      {
        id: "V1.054",
        title: "Tablet layout",
        description:
          "Adapt card positioning and navigation for tablet-sized displays.",
      },
      {
        id: "V1.055",
        title: "Desktop layout",
        description:
          "Optimise the dashboard for standard desktop and laptop display widths.",
      },
      {
        id: "V1.056",
        title: "Wide-screen layout",
        description:
          "Use available space effectively on wide and ultra-wide monitors without reducing readability.",
      },
      {
        id: "V1.057",
        title: "Dashboard performance review",
        description:
          "Review dashboard rendering and data loading to identify avoidable delays or repeated queries.",
      },
      {
        id: "V1.058",
        title: "Dashboard usability review",
        description:
          "Check whether the dashboard clearly communicates current status, useful actions, and next steps.",
      },
      {
        id: "V1.059",
        title: "Dashboard testing",
        description:
          "Test dashboard content, navigation, responsiveness, accessibility, loading, error, and empty states.",
      },
      {
        id: "V1.060",
        title: "Dashboard checkpoint",
        description:
          "Confirm that the athlete dashboard is responsive, accessible, data-driven, useful at a glance, and ready to support the training-session workflow.",
      },
    ],
  },

  {
    id: "training-sessions",
    title: "Training Sessions",
    milestone: "V1.100",
    checkpoint: "V1.100",
    description:
      "Build the core workflow for creating, recording, completing, reviewing, and managing athlete training sessions.",
    steps: [
      {
        id: "V1.061",
        title: "Session data model",
        description:
          "Define how training sessions, exercises, sets, and session details are stored.",
      },
      {
        id: "V1.062",
        title: "Create session screen",
        description:
          "Build the screen used to create and begin a new training session.",
      },
      {
        id: "V1.063",
        title: "Edit session screen",
        description:
          "Allow an existing training session to be updated safely.",
      },
      {
        id: "V1.064",
        title: "Delete session flow",
        description:
          "Allow a training session to be removed with an appropriate confirmation step.",
      },
      {
        id: "V1.065",
        title: "Exercise selector",
        description:
          "Allow users to find and add exercises to a training session.",
      },
      {
        id: "V1.066",
        title: "Set recording",
        description:
          "Record sets, repetitions, load, and other supported training values.",
      },
      {
        id: "V1.067",
        title: "Session history",
        description:
          "Display previously completed training sessions in a clear history view.",
      },
      {
        id: "V1.068",
        title: "Session calendar",
        description:
          "Show planned and completed training sessions within a calendar view.",
      },
      {
        id: "V1.069",
        title: "Initial training-session testing",
        description:
          "Test the initial session creation, editing, exercise selection, set recording, history, calendar, and deletion workflows.",
      },
    ],
  },
];