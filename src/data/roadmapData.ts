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
  steps: RoadmapStep[];
}

export const CURRENT_STEP = "V1.011";

export const roadmapGroups: RoadmapGroup[] = [
  {
    id: "foundation",
    title: "Foundation",
    milestone: "V1.010",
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
      {
        id: "V1.070",
        title: "Session exercise ordering",
        description: "Allow exercises within a training session to be arranged in the intended order.",
      },
      {
        id: "V1.072",
        title: "Add working sets",
        description: "Allow the athlete to add working sets to each exercise in a session.",
      },
      {
        id: "V1.074",
        title: "Record repetitions",
        description: "Store the number of repetitions completed for each working set.",
      },
      {
        id: "V1.076",
        title: "Record weight",
        description: "Store the weight used for each working set.",
      },
      {
        id: "V1.078",
        title: "Edit set data",
        description: "Allow recorded repetitions and weight values to be corrected before or after session completion.",
      },
      {
        id: "V1.080",
        title: "Delete set data",
        description: "Allow an unwanted working set to be safely removed from a session.",
      },
      {
        id: "V1.082",
        title: "Exercise notes",
        description: "Allow short notes to be recorded against an exercise within a training session.",
      },
      {
        id: "V1.084",
        title: "Session notes",
        description: "Allow general feedback and observations to be recorded for the complete session.",
      },
      {
        id: "V1.086",
        title: "Session effort rating",
        description: "Add the initial traffic-light effort rating for completed training sessions.",
      },
      {
        id: "V1.088",
        title: "Complete session flow",
        description: "Provide a clear action for finishing a session and confirming its recorded data.",
      },
      {
        id: "V1.090",
        title: "Session summary",
        description: "Display the exercises, sets, repetitions, weight and feedback recorded during a completed session.",
      },
      {
        id: "V1.092",
        title: "Training history",
        description: "Display previously completed sessions in chronological order.",
      },
      {
        id: "V1.094",
        title: "Training history detail",
        description: "Allow an athlete to open a previous session and review its complete recorded details.",
      },
      {
        id: "V1.096",
        title: "Edit completed session",
        description: "Allow permitted corrections to be made to a previously completed training session.",
      },
      {
        id: "V1.097",
        title: "Delete completed session",
        description: "Allow a completed session to be removed with an appropriate confirmation step.",
      },
      {
        id: "V1.098",
        title: "Training session validation",
        description: "Prevent incomplete or invalid session data from being saved.",
      },
      {
        id: "V1.099",
        title: "Training session QA",
        description: "Test session creation, recording, completion, history, editing and deletion workflows.",
      },
      {
        id: "V1.100",
        title: "Training Sessions checkpoint",
        description: "Confirm the complete training-session workflow is stable enough for continued V1 development.",
      },

    ],
  },
  
  {
    id: "strength-tracking",
    title: "Strength Tracking",
    milestone: "V1.130",
    description: "Build reliable lift tracking, performance history, personal records, targets, and strength-progress summaries using completed training-session data.",
    steps: [
      {
        id: "V1.101",
        title: "Tracked lifts table",
        description: "Create the database structure used to store each athlete's tracked lifts.",
      },
      {
        id: "V1.103",
        title: "Tracked lifts page",
        description: "Create the main page for viewing and managing lifts selected by the athlete.",
      },
      {
        id: "V1.105",
        title: "Add tracked lift",
        description: "Allow an athlete to select and add a lift to their personal tracking list.",
      },
      {
        id: "V1.107",
        title: "Edit tracked lift",
        description: "Allow the settings and details of a tracked lift to be updated.",
      },
      {
        id: "V1.109",
        title: "Archive tracked lift",
        description: "Allow a lift to be made inactive without deleting its historical records.",
      },
      {
        id: "V1.111",
        title: "Current lift value",
        description: "Display the athlete's latest recorded performance for each tracked lift.",
      },
      {
        id: "V1.113",
        title: "Lift history",
        description: "Display the recorded history associated with an individual tracked lift.",
      },
      {
        id: "V1.115",
        title: "Personal-record detection",
        description: "Identify when a completed set exceeds the athlete's previous best recorded performance.",
      },
      {
        id: "V1.117",
        title: "Personal-record confirmation",
        description: "Record and display a confirmed personal record without requiring duplicate manual entry.",
      },
      {
        id: "V1.119",
        title: "Lift target",
        description: "Allow an athlete to define a target value for a tracked lift.",
      },
      {
        id: "V1.121",
        title: "Lift progress calculation",
        description: "Calculate progress from the athlete's starting or previous value towards the current target.",
      },
      {
        id: "V1.123",
        title: "Lift progress display",
        description: "Present current values, targets and progress in a clear visual summary.",
      },
      {
        id: "V1.125",
        title: "Strength history validation",
        description: "Ensure lift records remain correctly connected to their source training sessions.",
      },
      {
        id: "V1.127",
        title: "Strength tracking empty states",
        description: "Provide guidance when the athlete has not yet tracked a lift or recorded performance data.",
      },
      {
        id: "V1.129",
        title: "Strength tracking QA",
        description: "Test tracked-lift management, history, targets, progress and personal-record behaviour.",
      },
      {
        id: "V1.130",
        title: "Strength Tracking checkpoint",
        description: "Confirm that core lift tracking works reliably from session entry through to progress review.",
      },
    ],
  },
  {
    id: "recovery-readiness",
    title: "Recovery & Readiness",
    milestone: "V1.150",
    description: "Provide simple, private, non-medical readiness check-ins covering energy, soreness, sleep quality, and recent recovery patterns.",
    steps: [
      {
        id: "V1.131",
        title: "Readiness data model",
        description: "Create the database structure for storing simple readiness and recovery responses.",
      },
      {
        id: "V1.133",
        title: "Readiness check-in",
        description: "Create a short athlete check-in that can be completed without interrupting training use.",
      },
      {
        id: "V1.135",
        title: "Energy rating",
        description: "Allow the athlete to record a simple self-reported energy level.",
      },
      {
        id: "V1.137",
        title: "Soreness rating",
        description: "Allow the athlete to record a simple general soreness level.",
      },
      {
        id: "V1.139",
        title: "Sleep rating",
        description: "Allow the athlete to record a simple subjective assessment of sleep quality.",
      },
      {
        id: "V1.141",
        title: "Readiness summary",
        description: "Present recent readiness responses without providing medical interpretation.",
      },
      {
        id: "V1.143",
        title: "Readiness history",
        description: "Allow the athlete to review previous readiness check-ins over time.",
      },
      {
        id: "V1.145",
        title: "Readiness privacy controls",
        description: "Ensure readiness information follows the athlete's privacy and account-mode rules.",
      },
      {
        id: "V1.147",
        title: "Readiness safe-language review",
        description: "Review labels and guidance so the feature does not imply diagnosis or medical advice.",
      },
      {
        id: "V1.149",
        title: "Recovery and readiness QA",
        description: "Test check-in creation, history, privacy and safe display behaviour.",
      },
      {
        id: "V1.150",
        title: "Recovery & Readiness checkpoint",
        description: "Confirm that the initial readiness feature is stable, private and appropriately limited.",
      },
    ],
  },
  {
    id: "goals-progression",
    title: "Goals & Progression",
    milestone: "V1.170",
    description: "Allow athletes to create appropriate strength goals and follow progress using reliable data recorded through training sessions.",
    steps: [
      {
        id: "V1.151",
        title: "Goals data model",
        description: "Create the database structure used to store athlete goals and their progress.",
      },
      {
        id: "V1.153",
        title: "Create strength goal",
        description: "Allow an athlete to create a goal connected to an eligible tracked lift.",
      },
      {
        id: "V1.155",
        title: "Edit goal",
        description: "Allow a goal's target and permitted settings to be updated.",
      },
      {
        id: "V1.157",
        title: "Archive goal",
        description: "Allow a goal to be closed without removing its historical progress.",
      },
      {
        id: "V1.159",
        title: "Goal progress calculation",
        description: "Calculate progress towards a goal using the athlete's recorded training data.",
      },
      {
        id: "V1.161",
        title: "Goal progress display",
        description: "Display the current value, target value and progress towards completion.",
      },
      {
        id: "V1.163",
        title: "Goal completion",
        description: "Recognise when a target has been achieved and preserve the completed goal.",
      },
      {
        id: "V1.165",
        title: "Goal history",
        description: "Allow active, completed and archived goals to be reviewed.",
      },
      {
        id: "V1.167",
        title: "Youth goal restrictions",
        description: "Apply the V1 youth-mode rules to prevent inappropriate or restricted goal types.",
      },
      {
        id: "V1.169",
        title: "Goals QA",
        description: "Test goal creation, progress, completion, history and age-mode restrictions.",
      },
      {
        id: "V1.170",
        title: "Goals & Progression checkpoint",
        description: "Confirm that goals are driven by reliable training data and follow account-mode rules.",
      },
    ],
  },
  {
    id: "analytics-reporting",
    title: "Analytics & Reporting",
    milestone: "V1.185",
    description: "Transform recorded training and strength data into clear, accurate, and understandable progress summaries and trends.",
    steps: [
      {
        id: "V1.171",
        title: "Analytics data queries",
        description: "Create the queries needed to summarise training and strength data.",
      },
      {
        id: "V1.173",
        title: "Training volume summary",
        description: "Calculate and display a simple summary of recorded training volume.",
      },
      {
        id: "V1.175",
        title: "Weekly training trend",
        description: "Show how recorded training activity changes across recent weeks.",
      },
      {
        id: "V1.177",
        title: "Strength progress chart",
        description: "Display the athlete's recorded progress for an individual tracked lift.",
      },
      {
        id: "V1.179",
        title: "Personal-record timeline",
        description: "Present confirmed personal records in chronological order.",
      },
      {
        id: "V1.181",
        title: "Analytics empty states",
        description: "Explain when more training data is needed before a useful chart or summary can be shown.",
      },
      {
        id: "V1.183",
        title: "Analytics accuracy review",
        description: "Verify that summaries and charts match the underlying session and lift records.",
      },
      {
        id: "V1.184",
        title: "Analytics performance review",
        description: "Check that analytics queries and charts load acceptably as training history grows.",
      },
      {
        id: "V1.185",
        title: "Analytics & Reporting checkpoint",
        description: "Confirm that V1 analytics are accurate, understandable and useful for personal progress review.",
      },
    ],
  },
  {
    id: "final-checks-launch",
    title: "Final Checks & Launch",
    milestone: "V1.200",
    description: "Test, secure, refine, and validate the complete Version 1 experience before releasing it to a small closed-alpha testing group.",
    steps: [
      {
        id: "V1.186",
        title: "End-to-end workflow testing",
        description: "Test the complete journey from account creation through training and progress review.",
      },
      {
        id: "V1.187",
        title: "Mobile layout review",
        description: "Review core V1 pages at the supported mobile screen sizes.",
      },
      {
        id: "V1.188",
        title: "Desktop layout review",
        description: "Review core V1 pages at the supported desktop screen sizes.",
      },
      {
        id: "V1.189",
        title: "Accessibility review",
        description: "Review keyboard access, labels, contrast and important interface states.",
      },
      {
        id: "V1.190",
        title: "Loading-state review",
        description: "Confirm that important pages clearly communicate when data is loading.",
      },
      {
        id: "V1.191",
        title: "Error-state review",
        description: "Confirm that expected errors provide safe and understandable recovery options.",
      },
      {
        id: "V1.192",
        title: "Privacy and youth-rules review",
        description: "Verify that V1 privacy controls and youth-mode restrictions are consistently applied.",
      },
      {
        id: "V1.193",
        title: "Database security review",
        description: "Review database access policies and confirm that users can only access permitted records.",
      },
      {
        id: "V1.194",
        title: "Performance review",
        description: "Identify and correct significant V1 page-loading or interaction delays.",
      },
      {
        id: "V1.195",
        title: "Bug-fix round",
        description: "Resolve release-blocking issues found during the complete V1 test pass.",
      },
      {
        id: "V1.196",
        title: "Personal-use release",
        description: "Deploy the V1 candidate for regular personal use before inviting additional testers.",
      },
      {
        id: "V1.197",
        title: "Personal-use validation",
        description: "Use the app in normal training and record any issues that were not visible during development testing.",
      },
      {
        id: "V1.198",
        title: "Closed-alpha preparation",
        description: "Prepare the app, tester access and essential feedback process for a small trusted group.",
      },
      {
        id: "V1.199",
        title: "V1 Closed Alpha checkpoint",
        description: "Confirm the app is ready for controlled use by the founder and a small group of trusted testers.",
      },
      {
        id: "V1.200",
        title: "Version 1 Closed Alpha release",
        description:
          "Confirm Version 1 is approved and released for controlled use by the founder and a small group of trusted testers.",
      },
    ],
  },

];