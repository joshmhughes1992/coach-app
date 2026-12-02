export interface RoadmapStep {
  id: string;
  title: string;
  description?: string;
}

export interface RoadmapGroup {
  id: string;
  title: string;
  milestone: string;
  description: string;
  steps: RoadmapStep[];
}

export const CURRENT_STEP = "V1.011";

export const roadmapGroups: RoadmapGroup[] = [
  {
    id: "foundation",
    title: "Foundation",
    milestone: "V1.000",
    description:
      "Establish the technical foundation, project structure, development environment, and core application architecture.",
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
    ],
  },

  {
    id: "authentication",
    title: "Authentication",
    milestone: "V1.010",
    description:
      "Build the account access, session management, and profile-routing foundation for app users.",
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
        title: "Auth testing",
        description:
          "Test successful, failed, interrupted, and expired authentication scenarios.",
      },
    ],
  },

  {
    id: "dashboard",
    title: "Dashboard",
    milestone: "V1.030",
    description:
      "Build the athlete dashboard and provide a clear overview of training, recovery, and progress.",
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
        title: "Dashboard responsiveness",
        description:
          "Ensure the dashboard remains usable across supported screen sizes.",
      },
      {
        id: "V1.039",
        title: "Dashboard testing",
        description:
          "Test dashboard content, navigation, responsiveness, and empty states.",
      },
    ],
  },

  {
    id: "training-sessions",
    title: "Training Sessions",
    milestone: "V1.060",
    description:
      "Build the core workflow for creating, recording, reviewing, and managing training sessions.",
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
        title: "Training session testing",
        description:
          "Test session creation, editing, recording, completion, and deletion workflows.",
      },
    ],
  },
];