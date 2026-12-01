export type StepStatus = "complete" | "current" | "upcoming";

export interface RoadmapStep {
  id: string;
  title: string;
}

export interface RoadmapGroup {
  id: string;
  title: string;
  milestone: string;
  steps: RoadmapStep[];
}

export const CURRENT_STEP = "V1.011";

export const roadmapGroups: RoadmapGroup[] = [
  {
    id: "foundation",
    title: "Foundation",
    milestone: "V1.000",
    steps: [
      {
        id: "V1.001",
        title: "Project structure",
      },
      {
        id: "V1.002",
        title: "Route configuration",
      },
      {
        id: "V1.003",
        title: "Application layout shell",
      },
      {
        id: "V1.004",
        title: "Sidebar navigation",
      },
      {
        id: "V1.005",
        title: "Dashboard scaffolding",
      },
      {
        id: "V1.006",
        title: "Environment configuration",
      },
      {
        id: "V1.007",
        title: "Supabase connection",
      },
      {
        id: "V1.008",
        title: "Database schema setup",
      },
      {
        id: "V1.009",
        title: "Development workflow",
      },
    ],
  },

  {
    id: "authentication",
    title: "Authentication",
    milestone: "V1.010",
    steps: [
      {
        id: "V1.011",
        title: "Supabase auth setup",
      },
      {
        id: "V1.012",
        title: "Login page",
      },
      {
        id: "V1.013",
        title: "Signup page",
      },
      {
        id: "V1.014",
        title: "Password reset",
      },
      {
        id: "V1.015",
        title: "Protected routes",
      },
      {
        id: "V1.016",
        title: "Profile creation flow",
      },
      {
        id: "V1.017",
        title: "Session persistence",
      },
      {
        id: "V1.018",
        title: "Logout flow",
      },
      {
        id: "V1.019",
        title: "Auth testing",
      },
    ],
  },

  {
    id: "dashboard",
    title: "Dashboard",
    milestone: "V1.030",
    steps: [
      {
        id: "V1.031",
        title: "Dashboard layout",
      },
      {
        id: "V1.032",
        title: "Welcome section",
      },
      {
        id: "V1.033",
        title: "Today's training card",
      },
      {
        id: "V1.034",
        title: "Recent activity card",
      },
      {
        id: "V1.035",
        title: "Readiness summary",
      },
      {
        id: "V1.036",
        title: "Goals summary",
      },
      {
        id: "V1.037",
        title: "Quick actions",
      },
      {
        id: "V1.038",
        title: "Dashboard responsiveness",
      },
      {
        id: "V1.039",
        title: "Dashboard testing",
      },
    ],
  },

  {
    id: "training-sessions",
    title: "Training Sessions",
    milestone: "V1.060",
    steps: [
      {
        id: "V1.061",
        title: "Session data model",
      },
      {
        id: "V1.062",
        title: "Create session screen",
      },
      {
        id: "V1.063",
        title: "Edit session screen",
      },
      {
        id: "V1.064",
        title: "Delete session flow",
      },
      {
        id: "V1.065",
        title: "Exercise selector",
      },
      {
        id: "V1.066",
        title: "Set recording",
      },
      {
        id: "V1.067",
        title: "Session history",
      },
      {
        id: "V1.068",
        title: "Session calendar",
      },
      {
        id: "V1.069",
        title: "Training session testing",
      },
    ],
  },
];
