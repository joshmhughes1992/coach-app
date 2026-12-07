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

export interface ReleaseTarget {
  id: string
  title: string
}

export const releaseTargets: ReleaseTarget[] = [
  {
    id: "V1.200",
    title: "Stable Personal Alpha",
  },
  {
    id: "V1.500",
    title: "Trusted Closed Alpha",
  },
  {
    id: "V1.800",
    title: "Expanded Alpha",
  },
  {
    id: "V2.000",
    title: "V2 Development Boundary",
  },
]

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
          "Show recent training frequency and consistency in a concise dashboard summary. Retrospective completed activity from the preceding 30 days may contribute to the initial current streak, but retrospective activity older than 30 days must not create or extend the current streak. A separate recent-consistency view may consider up to 90 days without presenting that full period as a continuous streak. Older historical activity remains available in history and records, and backfilled activity must not trigger misleading current streaks or bursts of historic achievement notifications.",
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
          "DEFER UNTIL DATA PREREQUISITES EXIST — V1.047 was reviewed, but no Supabase Dashboard queries were implemented. It remains blocked until the project has authoritative Supabase models for completed workout sessions, workout exercise and set records, strength goals, bodyweight check-ins, planned sessions, explicit authenticated-user ownership, appropriate grants and row-level access policies, migration and backfill behavior, browser-local/cloud reconciliation, deduplication, conflict resolution, and validated cutover rules. Browser-local profile, workout, goal and bodyweight data remains authoritative for the current personal-alpha architecture. V1.047 must not replace valid browser-local data with empty or incomplete cloud results.",
      },
      {
        id: "V1.048",
        title: "Dashboard data refresh",
        description:
          "SMALL REFINEMENT — A mounted Dashboard now refreshes when another same-origin browser tab changes the current account’s browser-local profile, workout or bodyweight source. Matching storage events are filtered by the exact normalized account key, unrelated keys and keys belonging to another account are ignored, data is re-read through the validated storage readers, mounted React state is updated without a page reload, and dependent Dashboard content recalculates naturally. V1.046 source-level error isolation is preserved: the last trustworthy snapshot remains when a matching source becomes malformed, its scoped source error clears when valid data returns, and listeners are removed on unmount. An account-keyed Dashboard snapshot remounts when the authenticated account changes, while immediate same-page bodyweight and goal updates remain intact. Boundaries: no Supabase Dashboard query was added, no polling was added, no manual Refresh button was added, no storage format changed, no local-data schema changed, no loading skeleton was added, and no real-time cloud claim is made. Validation: focused Dashboard tests passed, the full test suite passed, build passed, lint passed, diff check passed, live cross-tab workout update and restoration passed, live cross-tab bodyweight update and restoration passed, malformed bodyweight scoped-error and valid-data recovery passed, temporary browser test and backup keys were removed, and commit `Refresh dashboard data across browser tabs` was committed and pushed.",
      },
      {
        id: "V1.049",
        title: "Dashboard navigation links",
        description:
          "Connect dashboard cards and actions to the correct detailed application pages. Review authenticated navigation from the public root/home page, /login and /signup. Signed-out users may access the public homepage and authentication routes. Authenticated users with completed profiles should normally be directed to /dashboard, while authenticated users with incomplete profiles should be directed to /onboarding. Do not require an authenticated user to select Log in or Sign up merely to reach the existing authenticated destination. If the public homepage intentionally remains accessible after authentication, its actions must be session-aware and provide a clear Go to Dashboard path rather than misleading Log in or Sign up actions. Preserve logout behavior and valid public access for signed-out visitors. Treat client routing as UX behavior and preserve server-side data protection.",
      },
      {
        id: "V1.050",
        title: "Dashboard card consistency",
        description:
          "Standardise card spacing, typography, labels, and interaction patterns across the dashboard. Standardise vertical spacing between Effort History, Bodyweight Log, Bodyweight Trend, and neighbouring Dashboard cards. Use the shared Dashboard card-gap or layout spacing system rather than isolated one-off margins. Adjacent card borders must not appear to touch or overlap. Keep spacing visually consistent without creating unnecessary empty vertical space. Preserve semantic reading order and keyboard order.",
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
          "Adapt the dashboard layout for phones and other narrow displays. Verify that Effort History, Bodyweight Log, Bodyweight Trend, and other stacked cards retain clear visual separation at narrow phone widths. Ensure shared card spacing does not cause horizontal overflow or excessive vertical scrolling. Review the crowded mobile header and persistent mobile navigation separately within this step’s existing scope. Consider a later adaptive or sticky mobile navigation pattern only after confirming the correct high-frequency destinations.",
      },
      {
        id: "V1.054",
        title: "Tablet layout",
        description:
          "Adapt card positioning and navigation for tablet-sized displays. Verify consistent inter-card spacing and section separation on tablet widths. Confirm card borders, controls, and touch targets do not visually merge.",
      },
      {
        id: "V1.055",
        title: "Desktop layout",
        description:
          "Optimise the dashboard for standard desktop and laptop display widths. Verify the Dashboard grid and supporting-summary containers preserve the shared vertical card gap. Confirm responsive grid alignment does not collapse spacing between Effort History and Bodyweight Log.",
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
          "Check whether the dashboard clearly communicates current status, useful actions, and next steps. Review whether authenticated users opening /, /login or /signup reach the useful authenticated destination without an unnecessary public-homepage detour. Decide whether authenticated root access should redirect directly to Dashboard or Onboarding, or whether the public homepage should remain accessible with session-aware actions. Confirm Effort History, Bodyweight Log, and Bodyweight Trend read as distinct but related sections. Review spacing, information hierarchy, and scrolling together rather than treating card gaps as an isolated cosmetic issue.",
      },
      {
        id: "V1.059",
        title: "Dashboard testing",
        description:
          "Test dashboard content, navigation, responsiveness, accessibility, loading, error, and empty states. Explicit coverage must include signed-out visits to /, /login and /signup, authenticated completed-profile visits to /, /login and /signup, authenticated incomplete-profile visits to /, /login and /signup, session restoration before route selection, avoiding redirect loops and blank intermediate screens, logout returning the user to the correct public destination, phone, tablet, desktop and wide-screen inter-card spacing, Effort History and Bodyweight Log borders remaining visually separate, no horizontal overflow, and logical DOM and keyboard order after spacing or navigation changes.",
      },
      {
        id: "V1.060",
        title: "Dashboard checkpoint",
        description:
          "Confirm that the athlete dashboard is responsive, accessible, data-driven, useful at a glance, and ready to support the training-session workflow. Review the full Dashboard-phase history from V1.031 through V1.059, including every completed implementation, no-production-change decision, test-only verification, small refinement, substituted outcome and deferral. Identify the outcome of each step by roadmap ID, record every unresolved or deferred requirement by roadmap ID, and confirm that each deferral has a valid later roadmap owner or prerequisite step. Distinguish delivered behavior from intentionally unnecessary behavior and deferred behavior, and verify that no derived \"complete\" status is mistaken for delivered functionality. Produce a concise checkpoint debt and dependency register, and confirm that all critical Dashboard defects are resolved or explicitly owned by a later step. Confirm that the checkpoint wording does not overstate cloud, multi-device, planned-session, readiness or other unsupported capabilities. V1.047 Dashboard data queries remains explicitly deferred until authoritative Supabase models exist for completed workout sessions, workout exercise and set records, strength goals, bodyweight check-ins and planned sessions, together with explicit authenticated-user ownership, appropriate grants and row-level access policies, migration and backfill behavior, browser-local/cloud reconciliation, deduplication, conflict resolution and validated cutover rules. V1.060 must verify that these prerequisites remain present in later roadmap work. V1.060 must not claim that Dashboard training data is Supabase-backed while browser-local profile, workout, goal and bodyweight data remains authoritative. If the prerequisites still do not exist at V1.060, carry V1.047 forward in the checkpoint debt register rather than silently treating it as delivered. Review earlier documented Dashboard UX deferrals and confirm that authenticated root/login/signup routing, Dashboard card spacing and density, mobile navigation and narrow headers, duplicate \"Training history\" and \"Recent training\" hierarchy, bodyweight placeholder neutrality, bodyweight achieved-goal state, Exercise Details progress spacing and Goal Settings width, and accessibility, privacy, responsive layout and usability follow-ups remain owned and have not been lost.",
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
          "Define how training sessions, exercises, sets, and session details are stored. Activity records must support live, retrospective, imported and planned entry methods. Store planned date/time, actual activity date/time, record creation time and last update time separately. Athletes can create workouts and activities in advance, and athlete-created and future coach-assigned sessions must reuse one shared planned-session model that preserves the difference between planned values and actual completed values. Future lifecycle states may include draft, planned, active, completed, partially completed, skipped and cancelled; confirm the exact lifecycle during implementation audit before development. Starting a session does not itself mean the session was completed. Preserve account ownership, creator, last editor, scheduled date, timestamps, source and change history where relevant. Future cloud or multi-device behavior must not overwrite unsubmitted athlete changes. Rescheduling is represented as a recorded date or lifecycle transition rather than requiring a permanent rescheduled status. Completed activity may predate account creation but must not predate the athlete's date of birth. Future dates are rejected for completed activity and allowed for planned activity. Historical dates support exact-day, month-only and year-only precision. Historical results support exact and estimated confidence, and historical records support optional context notes. The running activity model must reuse the shared lifecycle and preserve distance, duration, average pace, target pace, interval structure, recovery intervals, session purpose or type, optional effort target, completion outcome, perceived effort, date, and planned versus completed values where planning exists. Do not force strength set fields onto running or conditioning. The conditioning model must reuse the shared lifecycle and may preserve rounds, work and recovery durations, exercise sequence, completion target, optional effort target, planned versus completed values, and completion outcome. Preserve optional elevation or heart-rate data only when genuinely available. Preserve source and precision such as manual, GPS, wearable or imported summary, distinguish elapsed time from moving time where supported, and distinguish recorded distance from estimated distance. Do not infer session focus only from free-text activity names.",
      },
      {
        id: "V1.062",
        title: "Create session screen",
        description:
          "Build the screen used to create activity through three distinct paths: Start training, Add past activity and Plan future activity. Athletes can create future strength workouts with a workout name, optional purpose, scheduled date and optional time, exercise order, planned set rows, and optional athlete-visible notes and permitted substitutions. Planned set rows may preserve planned load, repetitions or repetition range, warm-up or working-set classification, optional effort target, optional rest target and permitted substitutions. Starting a workout must prefill exercises and planned set values so the athlete does not re-enter every planned value. A set completed as prescribed may use a quick tick or confirm action, while actual load, repetitions, effort, rest and outcome remain editable. Keep the active-training interface focused on the current session, current activity and current work. Do not display the full workout or activity history beneath active training. Allow only concise previous-performance context directly relevant to the current activity. A previously planned activity can later be reopened and started without recreating its setup, while planned information is preserved and actual start and completion times are recorded. Preserve these principles across strength, running, conditioning, mobility, fitness testing and sport practice.",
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
          "Replace the temporary exercise-only example with a real Activity Library selector. Use “activity” as the neutral umbrella term before a category is selected, then use category-specific wording such as exercise for strength, run or interval for running, drill or interval for conditioning, and practice or activity for sport. Search and appropriate filters must support standard strength exercises, machine exercises, running, conditioning, mobility, fitness tests, sport practice and custom activities. Where later scope permits, recent and favourite activities may also be available. Keep the selector category-neutral until an activity type is chosen.",
      },
      {
        id: "V1.066",
        title: "Set recording",
        description:
          "Record individual set rows rather than multiplying one weight and repetition value across a group of sets. Each strength set may retain its own planned and actual load, planned and completed repetitions or repetition range, completion state, set type, warm-up or working-set classification, optional target or recorded effort, optional target or recorded rest, optional RPE or RIR and optional note. Support straight, ramping, step-up, back-off and drop sets without duplicating an entire exercise entry. Support warm-up and working set classifications, preserve warm-up sets in history, and keep warm-up sets distinct from working sets for volume, progression and personal-record calculations. Support explicit completed, partially completed, failed and skipped outcomes, with planned repetitions stored separately from completed repetitions where relevant. Allow added sets, added exercises and permitted substitutions while preserving the relationship to the original planned work. Record failed sets explicitly rather than through overall effort alone and allow an optional failure or partial-completion note. Do not treat every deviation from the plan as failure.",
      },
      {
        id: "V1.067",
        title: "Session history",
        description:
          "Display previously completed training sessions in a clear history view. Full workout and activity history belongs on this dedicated history page rather than beneath an active-session workflow. Preserve separate review of completed sessions while the active session remains focused on the current activity. Historical dates display according to recorded precision, keeping exact-day, month-only and year-only dates visibly distinct. Estimated results remain labelled, and activities excluded from current streak calculations remain visible in history.",
      },
      {
        id: "V1.068",
        title: "Session calendar",
        description:
          "Show planned and completed training sessions within a calendar view. Planned and completed activities are visually distinct, and when planned date and actual completion date differ, both remain visible.",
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
        description: "Allow the athlete to add working sets to each exercise in a session. Prefill a new set from the previous set so that only changed values need adjustment. Support duplicate-previous-set, apply-values-to-remaining-sets and add-another-set controls so straight sets do not require repeated identical load and repetition entry.",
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
        description: "Allow short, optional notes to be recorded against an exercise or current activity within a training session.",
      },
      {
        id: "V1.084",
        title: "Session notes",
        description: "Allow general feedback and observations to be recorded for the complete session. Optional historical context notes for live, planned and retrospective activities may include event or competition details, location and verification/source, such as \"Completed at XYZ competition.\"",
      },
      {
        id: "V1.086",
        title: "Session effort rating",
        description: "Add the initial traffic-light overall-session effort rating during the end-of-session review for completed training sessions. Keep overall-session effort separate from factual set outcomes. Do not duplicate exercise or activity-level feedback unless each rating has a clearly distinct coaching purpose.",
      },
      {
        id: "V1.088",
        title: "Complete session flow",
        description: "Provide a clear action for finishing a session and confirming its recorded data. Starting a session does not itself complete it. Request exercise or activity-level effort feedback only after all relevant sets or work for that activity are complete. Keep effort feedback separate from factual outcomes such as completed, partially completed, failed or skipped. Do not require exercise or activity-level effort for activity types where it has no clear coaching purpose.",
      },
      {
        id: "V1.090",
        title: "Session summary",
        description: "Display the exercises, sets, repetitions, weight and feedback recorded during a completed session. Compare planned and completed exercises and sets, including adjusted loads and repetitions, failed, partial, skipped, added and substituted work, and preserve exact set, exercise and session attribution. Do not fabricate adherence percentages before an adherence model is defined. Use neutral wording for differences from the plan.",
      },
      {
        id: "V1.092",
        title: "Training history",
        description: "Display previously completed sessions in chronological order. The history model supports safe correction of historical date, date precision, result confidence, event or competition details, location, verification/source and context notes while preserving ownership and triggering any required record or trend recalculation.",
      },
      {
        id: "V1.094",
        title: "Training history detail",
        description: "Allow an athlete to open a previous session and review its complete recorded details.",
      },
      {
        id: "V1.096",
        title: "Edit completed session",
        description: "Allow permitted corrections to be made to a previously completed training session, including historical date, date precision, result confidence, event or competition details, location, verification/source and context notes. Corrections preserve ownership and trigger any required record or trend recalculation.",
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
        description: "Test athlete-created drafts and planned sessions, prefilled active sessions, planned versus actual changes, session creation, recording, completion, history, editing and deletion workflows, interrupted and future offline behavior, and phone, tablet, desktop, keyboard and touch interaction. Explicit coverage includes retrospective entry after date of birth but before account creation, rejection before date of birth, rejection of future completed activity, acceptance of future planned activity, exact-day, month-only and year-only historical dates, exact versus estimated historical results, 30-day current-streak eligibility, 90-day recent-consistency context, older history excluded from current streak but retained in history, planned to active to completed flow, skipped and rescheduled planned activities, and duplicate retrospective-entry prevention or warning. Add coverage for straight sets with repeated values, ramping or step-up sets with different loads and repetitions, previous-set prefill, duplicate previous set, warm-up versus working-set handling, warm-up exclusion or separate treatment in supported calculations, completed, partial, failed and skipped set outcomes, planned versus completed repetitions, failed-set notes, effort feedback appearing only after the appropriate completion point, added and substituted work, completion review, account isolation, full history remaining outside the active-session screen, contextual previous-performance information without exposing the full history, activity-neutral terminology across strength, running, conditioning, mobility, fitness tests and sport practice, and Activity Library selector behavior beyond the temporary Bench Press-only example. Add running evidence validation for distance, duration, average pace, target pace, interval structure, recovery intervals, purpose or type, completion outcome, perceived effort, optional effort target, date, planned versus completed values, optional elevation or heart rate, manual or imported source precision, elapsed versus moving time, and recorded versus estimated distance. Test conditioning rounds, work and recovery durations, exercise sequence, completion target and planned-versus-completed outcomes without applying strength set fields. Coach-assignment testing must cover authorised and unauthorised assignment, source and creator display, one-session versus future-session updates, athlete and coach edits, edits before and during a session, relationship removal, subscription loss, conflicting updates, privacy and youth restrictions. Entitlement testing must cover zero, one and two planned sessions, creation beyond the configured free limit, whether completion frees an available slot, downgrade with existing plans, upgrade and cancellation, offline entitlement state, direct-link access, no loss of completed history, no active-session interruption, and contextual accessible upgrade messaging.",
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
        description: "Create the database structure used to store each athlete's tracked lifts and the foundation for personal records. Historical personal bests may be entered independently of a complete session, with exact-day, month-only or year-only date precision. An exact result with an approximate date may be treated as a confirmed historical personal best, while an estimated result remains labelled as an estimated historical best. Historical personal bests may predate account creation but not date of birth.",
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
        description: "Identify when a completed set exceeds the athlete's previous best recorded performance and support independently entered historical personal bests. Optional fields include event or competition name, location, verification/source and notes, such as \"Completed at XYZ competition.\"",
      },
      {
        id: "V1.117",
        title: "Personal-record confirmation",
        description: "Record and display a confirmed personal record without requiring duplicate manual entry. Historical confirmed and estimated personal bests preserve date precision, exact or estimated result confidence, event or competition context, location, verification/source and notes, and remain subject to the date-of-birth and account-creation historical boundaries.",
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
        description: "Create the database structure used to store athlete goals and their progress. Preserve explicit future goal types for running rather than using a generic running goal: completing a target distance, completing a distance continuously, improving a result over a specified distance, sustaining a target pace over a specified distance or duration, improving running consistency, building toward an event date, and returning to consistent running after a break. A pace goal must include the distance or duration over which the pace is sustained.",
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
        description: "Calculate progress towards a goal using the athlete's recorded training data. Establish one shared coaching-recommendation framework with category-specific strategies for strength, running, conditioning, mobility, fitness testing and sport practice. Do not adapt strength formulas by replacing load or repetitions with running distance or pace. Centralize data sufficiency, goal and target-date handling, confidence and limitation wording, privacy and account isolation, youth protections, transparent explanations, progressive disclosure, auditability and next-action presentation. For running distance-completion goals, compare the longest relevant completed run with the target and use recent consistency only as supporting evidence. For target-time goals, compare recent results over the same distance or otherwise genuinely comparable controlled efforts. For pace goals, require the intended distance or duration and do not compare unrelated distances through raw pace alone. For consistency goals, use completed-session frequency within the defined period without treating frequency alone as fitness improvement. Compare only genuinely comparable running results, distinguish observed completed results from estimated equivalent performances, and label calculated equivalents as estimates. Require sufficient comparable evidence before describing a trend and preserve neutral future states for insufficient comparable data, an unchanged latest comparable result, an improved latest comparable result, a lower latest comparable result, recent load higher than the established pattern and insufficient target-date evidence. Future authorised coaching may allow reusable templates, athlete session assignments, scheduled programming, exercise and set targets, notes and substitutions, completed-evidence review and later-session adjustments. Reuse the athlete planned-session model and keep assignment separate from social feeds, followers and public workout sharing. An explicit coach-athlete relationship and permissions are required. The athlete must see who created and last changed a session, what changed, when it changed, whether the update affects one session or future sessions, and which fields remain editable. Define ownership, unlinking, coach removal, subscription loss and downgrade behavior before implementation. Do not silently overwrite an active or completed athlete session.",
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
        description: "Apply the V1 youth-mode rules to prevent inappropriate or restricted goal types. Review running recommendations separately for youth profiles with age-appropriate, non-pressure-oriented language and privacy protections. Avoid adult progression assumptions, medical or injury-risk prediction, and unrestricted event-distance, pace or load features where youth-specific restrictions are required.",
      },
      {
        id: "V1.169",
        title: "Goals QA",
        description: "Test goal creation, progress, completion, history and age-mode restrictions. Include each running goal type, missing and insufficient data, one versus multiple comparable results, unrelated distances, observed versus estimated results, unchanged, improved and lower results, missing target dates, manual versus imported data precision, elapsed versus moving-time handling where supported, perceived effort remaining distinct from external load, no readiness or injury inference, neutral language, account isolation, youth safeguards, progressive-disclosure content boundaries and explicit confirmation that strength formulas are not reused for running recommendations.",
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
    id: "stable-personal-launch",
    title: "Stable Personal Alpha",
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
        description: "Confirm Version 1 is approved and released for controlled use by the founder and a small group of trusted testers.",
      },
    ],
  },

  {
    id: "data-reliability",
    title: "Data Reliability",
    milestone: "V1.240",
    description: "Strengthen saving, recovery, history integrity, account-data handling, backup planning, and protection against data loss or duplication during genuine personal use.",
    steps: [
      {
        id: "V1.201",
        title: "Personal-use logging period",
        description:
          "Begin recording issues discovered through real usage.",
      },
      {
        id: "V1.205",
        title: "Duplicate-record prevention",
        description:
          "Prevent repeated submissions from creating duplicates.",
      },
      {
        id: "V1.210",
        title: "Save-confirmation consistency",
        description:
          "Make it clear when changes have been stored.",
      },
      {
        id: "V1.215",
        title: "Interrupted-action recovery",
        description:
          "Improve behaviour after refreshes, dropped connections and accidental navigation.",
      },
      {
        id: "V1.220",
        title: "Historical-data integrity review",
        description:
          "Confirm later changes do not rewrite completed records unexpectedly.",
      },
      {
        id: "V1.225",
        title: "Account data export foundation",
        description:
          "Establish a supported method for retrieving personal records.",
      },
      {
        id: "V1.230",
        title: "Account data deletion foundation",
        description:
          "Establish a controlled deletion process.",
      },
      {
        id: "V1.235",
        title: "Backup and restoration review",
        description:
          "Review how important data could be recovered.",
      },
      {
        id: "V1.239",
        title: "Data-reliability testing",
        description:
          "Test common and unusual data changes.",
      },
      {
        id: "V1.240",
        title: "Data Reliability checkpoint",
        description:
          "Confirm that real usage has not revealed unresolved critical data-loss, duplication or history-corruption problems. Save states must be understandable, with an agreed approach to account-data export and deletion.",
      },
    ],
  },

  {
    id: "everyday-usability-insights",
    title: "Everyday Usability & Insights",
    milestone: "V1.300",
    description:
      "Improve the repeated-use experience across mobile and desktop, reduce friction during training, introduce private journal functionality, and provide useful basic training insights.",
    steps: [
      {
        id: "V1.241",
        title: "Repeated-action review",
        description:
          "Identify friction in actions performed every training day.",
      },
      {
        id: "V1.245",
        title: "Session-entry efficiency",
        description:
          "Reduce unnecessary interactions during an active workout. Keep the active-training interface focused on the current session and current activity; do not display the full workout or activity history on the active-session screen. Move full history to the dedicated session or activity history page. A concise previous-performance reference may appear during training only when directly relevant to the current activity. Avoid unnecessary visual mass while the athlete is actively training.",
      },
      {
        id: "V1.250",
        title: "Navigation refinement",
        description:
          "Improve movement between high-frequency areas.",
      },
      {
        id: "V1.255",
        title: "Mobile-use refinement",
        description:
          "Improve controls used during training on a phone.",
      },
      {
        id: "V1.260",
        title: "Desktop-use refinement",
        description:
          "Improve analysis and planning on larger displays.",
      },
      {
        id: "V1.265",
        title: "Personal journal foundation",
        description:
          "Allow private training reflections beyond session notes.",
      },
      {
        id: "V1.270",
        title: "Journal and session linking",
        description:
          "Connect reflections to dates or sessions.",
      },
      {
        id: "V1.275",
        title: "Basic analytics overview",
        description:
          "Summarise useful activity without overwhelming the athlete.",
      },
      {
        id: "V1.280",
        title: "Exercise-frequency insight",
        description:
          "Show how often supported exercises have been performed.",
      },
      {
        id: "V1.285",
        title: "Training-volume overview",
        description:
          "Summarise volume with clear limitations.",
      },
      {
        id: "V1.290",
        title: "Consistency overview",
        description:
          "Show training frequency over an appropriate period.",
      },
      {
        id: "V1.295",
        title: "Insight wording review",
        description:
          "Avoid medical or guaranteed conclusions. Use neutral, non-judgemental wording for slower or unchanged running results and no guilt-oriented language for missed sessions. Do not use a rigid universal mileage-increase percentage or guarantee safe progression. Avoid universal claims about safe progression, injury prediction or medical readiness. Keep persistent pain, illness and concerning symptoms outside the app's coaching scope. Do not infer physiological recovery, fatigue, injury risk or readiness to train from running pace, distance, frequency or perceived effort. Keep external running work distinct from perceived internal effort and require data sufficiency warnings to remain visible with concise, progressive-disclosure content.",
      },
      {
        id: "V1.299",
        title: "Everyday usability testing",
        description:
          "Test the improved repeated-use workflow.",
      },
      {
        id: "V1.300",
        title: "Everyday Usability checkpoint",
        description:
          "Confirm that the app supports regular training without persistent friction. Mobile recording, desktop review, navigation, journal use and basic analytics must work together coherently.",
      },
    ],
  },

  {
    id: "privacy-security-accessibility",
    title: "Privacy, Security & Accessibility",
    milestone: "V1.360",
    description: "Review account access controls, sensitive-data handling, privacy language, keyboard support, screen-reader structure, colour, contrast, motion, focus, and accessibility regression risks.",
    steps: [
      {
        id: "V1.301",
        title: "Database access-policy review",
        description:
          "Verify account-level access controls across stored data. Future coach-athlete access must require an explicit relationship and scoped permissions for creating, assigning, changing and reviewing sessions. Review ownership, creator, last editor, one-session versus future-session update scope, unlinking, coach removal, relationship loss, youth restrictions and privacy boundaries. Preserve athlete account isolation and prohibit unauthorised coach access or silent overwrite of athlete active or completed sessions.",
      },
      {
        id: "V1.310",
        title: "Authentication abuse review",
        description:
          "Review common misuse and repeated-attempt scenarios.",
      },
      {
        id: "V1.320",
        title: "Sensitive-field review",
        description:
          "Minimise collection and exposure of sensitive information.",
      },
      {
        id: "V1.330",
        title: "Privacy-language review",
        description:
          "Explain what is collected and why.",
      },
      {
        id: "V1.340",
        title: "Keyboard-access review",
        description:
          "Test core workflows without pointer input.",
      },
      {
        id: "V1.345",
        title: "Screen-reader structure review",
        description:
          "Improve landmarks, labels and reading order.",
      },
      {
        id: "V1.350",
        title: "Colour and contrast review",
        description:
          "Ensure state does not rely solely on colour.",
      },
      {
        id: "V1.355",
        title: "Reduced-motion and focus review",
        description:
          "Check motion preferences and visible focus.",
      },
      {
        id: "V1.359",
        title: "Accessibility regression testing",
        description:
          "Recheck core workflows after changes.",
      },
      {
        id: "V1.360",
        title: "Privacy, Security and Accessibility checkpoint",
        description:
          "Confirm that core data is protected by reviewed access policies, sensitive information is limited, privacy wording is understandable, and essential workflows meet the agreed accessibility baseline.",
      },
    ],
  },

  {
    id: "stable-personal-alpha",
    title: "Stable Personal Alpha",
    milestone: "V1.400",
    description:
      "Validate the app through sustained personal use across repeated training cycles, growing data history, recurring workflows, critical fixes, and a final internal stability assessment.",
    steps: [
      {
        id: "V1.361",
        title: "Sustained-use test period",
        description:
          "Use the app consistently across repeated training cycles.",
      },
      {
        id: "V1.370",
        title: "Long-history performance review",
        description:
          "Check behaviour as session and set history grows.",
      },
      {
        id: "V1.375",
        title: "Personal workflow gap review",
        description:
          "Record recurring needs not covered by the current product.",
      },
      {
        id: "V1.380",
        title: "Critical personal-use fixes",
        description:
          "Resolve problems that repeatedly interrupt real usage.",
      },
      {
        id: "V1.385",
        title: "Non-essential scope review",
        description:
          "Defer features that do not support the V1 objective.",
      },
      {
        id: "V1.390",
        title: "Stable Personal Alpha assessment",
        description:
          "Compare the app against stability criteria.",
      },
      {
        id: "V1.399",
        title: "Stable Personal Alpha acceptance",
        description:
          "Complete the final internal review.",
      },
      {
        id: "V1.400",
        title: "Stable Personal Alpha milestone",
        description:
          "Confirm that the founder has used the app over a sustained period with meaningful accumulated data. Core workflows must remain dependable, with no known critical issue routinely preventing training, corrupting records or exposing another account's information.",
      },
    ],
  },

  {
    id: "trusted-closed-alpha",
    title: "Trusted Closed Alpha",
    milestone: "V1.500",
    description:
      "Prepare the application, onboarding, account isolation, tester consent, feedback, support, recovery, monitoring, rollback, deployment, and invitation processes for a small trusted adult testing group.",
    steps: [
      {
        id: "V1.401",
        title: "Tester account-isolation test",
        description:
          "Verify each tester sees only authorised information.",
      },
      {
        id: "V1.410",
        title: "First-time onboarding review",
        description:
          "Test whether a new user can begin without verbal instruction.",
      },
      {
        id: "V1.420",
        title: "Closed Alpha disclosure",
        description:
          "Explain that the product is unfinished and being tested.",
      },
      {
        id: "V1.425",
        title: "Tester consent and privacy acknowledgement",
        description:
          "Present testing and data-use information.",
      },
      {
        id: "V1.430",
        title: "Feedback submission flow",
        description:
          "Allow testers to report problems and suggestions.",
      },
      {
        id: "V1.435",
        title: "Bug-report context capture",
        description:
          "Collect enough non-sensitive information to reproduce issues.",
      },
      {
        id: "V1.440",
        title: "Tester support process",
        description:
          "Establish how testers obtain help.",
      },
      {
        id: "V1.445",
        title: "Account recovery and email delivery verification",
        description:
          "Configure and verify production-capable authentication email delivery before Trusted Closed Alpha. Review password-reset rate limits with a preferred user experience of approximately two to three requests within a 10–15 minute period where supported. When a limit is reached, show clear guidance explaining when the user can try again, while preserving neutral wording that does not reveal whether an account exists. Test delivery, expired links, reused links, resend behaviour and successful recovery.",
      },
      {
        id: "V1.450",
        title: "Tester data deletion process",
        description:
          "Verify appropriate deletion.",
      },
      {
        id: "V1.455",
        title: "Production-like environment review",
        description:
          "Separate real testing from unsafe local assumptions.",
      },
      {
        id: "V1.460",
        title: "Release configuration review",
        description:
          "Check environment variables, redirects and deployment settings.",
      },
      {
        id: "V1.465",
        title: "Monitoring foundation",
        description:
          "Add proportionate visibility of failures.",
      },
      {
        id: "V1.470",
        title: "Closed Alpha rollback plan",
        description:
          "Define the response to serious release problems.",
      },
      {
        id: "V1.475",
        title: "Tester seed-data removal",
        description:
          "Remove fake or founder-specific data.",
      },
      {
        id: "V1.480",
        title: "Multi-user load check",
        description:
          "Check expected small-scale concurrent use.",
      },
      {
        id: "V1.485",
        title: "Closed Alpha critical-path testing",
        description:
          "Test signup through repeated use.",
      },
      {
        id: "V1.490",
        title: "Tester invitation process",
        description:
          "Define how trusted testers are added.",
      },
      {
        id: "V1.495",
        title: "Closed Alpha readiness review",
        description:
          "Check all entry criteria.",
      },
      {
        id: "V1.499",
        title: "Closed Alpha release approval",
        description:
          "Approve the limited tester release.",
      },
      {
        id: "V1.500",
        title: "Trusted Closed Alpha milestone",
        description:
          "Confirm that the app is ready for controlled use by the founder and two to five trusted adult testers. Accounts must be isolated, onboarding must work, support and feedback routes must exist, and testers must understand that the app is unfinished.",
      },
    ],
  },

  {
    id: "stable-closed-alpha",
    title: "Stable Closed Alpha",
    milestone: "V1.600",
    description:
      "Validate the app through genuine use by the trusted Closed Alpha group, review onboarding and workflows, resolve critical issues, and confirm stable use beyond the founder.",
    steps: [
      {
        id: "V1.501",
        title: "Closed Alpha launch",
        description:
          "Enable access for the approved tester group.",
      },
      {
        id: "V1.510",
        title: "Onboarding feedback review",
        description:
          "Identify confusion during first use.",
      },
      {
        id: "V1.520",
        title: "Workflow completion review",
        description:
          "Check whether testers can record real training.",
      },
      {
        id: "V1.530",
        title: "Tester data-quality review",
        description:
          "Identify unexpected inputs and usage patterns.",
      },
      {
        id: "V1.540",
        title: "Cross-device testing",
        description:
          "Review tester devices and browsers.",
      },
      {
        id: "V1.550",
        title: "Closed Alpha issue triage",
        description:
          "Classify issues by severity and frequency.",
      },
      {
        id: "V1.560",
        title: "Critical Alpha fixes",
        description:
          "Resolve security, data-loss and workflow-blocking problems.",
      },
      {
        id: "V1.570",
        title: "High-friction workflow fixes",
        description:
          "Address repeated usability failures.",
      },
      {
        id: "V1.580",
        title: "Feature-value review",
        description:
          "Identify features testers use and understand.",
      },
      {
        id: "V1.590",
        title: "Closed Alpha stability assessment",
        description:
          "Evaluate readiness for wider controlled testing.",
      },
      {
        id: "V1.599",
        title: "Closed Alpha completion review",
        description:
          "Confirm that critical findings are addressed.",
      },
      {
        id: "V1.600",
        title: "Stable Closed Alpha milestone",
        description:
          "Confirm that a small independent adult tester group has completed real workflows and the most serious findings have been resolved. The app must demonstrate account separation and repeatable use beyond the founder.",
      },
    ],
  },

  {
    id: "closed-beta-preparation",
    title: "Closed Beta",
    milestone: "V1.700",
    description:
      "Define the supported V1 beta scope, improve onboarding and help, establish operational processes, and prepare the app for a broader but still controlled adult testing group.",
    steps: [
      {
        id: "V1.601",
        title: "Beta scope definition",
        description:
          "Define features officially included in the V1 beta. Future paid tiers and entitlements are recorded only as a configurable product hypothesis requiring later validation. A possible free athlete tier includes unlimited immediate workout logging, a small number of reusable templates, and up to two upcoming planned sessions at one time as a hypothesised allowance, not a final or hard-coded core-model limit. Existing planned sessions may still be started, completed, edited, rescheduled or deleted after downgrade, and completed history remains accessible. Coach assignment is unavailable unless separately entitled. A possible paid athlete tier includes more or unlimited upcoming planned sessions and reusable templates, scheduling farther in advance, recurring sessions, multi-week programmes and blocks, advanced planned-versus-completed analysis, automated progression, recommendation-to-plan workflows, calendar integration, and bulk copy, duplication and scheduling. A possible coaching add-on includes coach-created templates, athlete assignments, athlete-specific programming, multi-week programme blocks, coach completion review, planned-versus-completed analysis, plan-change notifications and coach-athlete permissions with change history. Limits must remain outside the core session model in a configurable entitlement or plan-capability layer, and the final free allowance must be validated through product and usability testing. Downgrading must not delete planned or completed sessions; readable planned sessions remain available, users at the limit can still start, complete, edit, reschedule or delete existing sessions, and only creation beyond the applicable limit is blocked. Explain limits before substantial plan-entry work, never interrupt an active workout with an upgrade prompt, and do not paywall safety controls, privacy controls, personal-data export or account deletion. Define whether coach-assigned sessions count toward athlete or coach limits and the behaviour when coach access, a coaching relationship or a subscription ends. Avoid dark patterns, artificial urgency, misleading countdowns and threats of data loss.",
      },
      {
        id: "V1.610",
        title: "Supported-platform definition",
        description:
          "Document supported devices and browsers.",
      },
      {
        id: "V1.620",
        title: "Beta onboarding refinement",
        description:
          "Improve onboarding using findings from Closed Alpha.",
      },
      {
        id: "V1.630",
        title: "In-app help foundation",
        description:
          "Add concise guidance for unfamiliar workflows.",
      },
      {
        id: "V1.640",
        title: "Beta feedback categorisation",
        description:
          "Separate bugs, usability problems and feature requests.",
      },
      {
        id: "V1.650",
        title: "Operational monitoring review",
        description:
          "Improve visibility of failures and availability.",
      },
      {
        id: "V1.660",
        title: "Performance baseline",
        description:
          "Establish acceptable loading behaviour.",
      },
      {
        id: "V1.670",
        title: "Privacy documentation draft",
        description:
          "Prepare user-facing privacy information.",
      },
      {
        id: "V1.675",
        title: "Terms and product-boundary draft",
        description:
          "Explain the service, limitations and responsibilities.",
      },
      {
        id: "V1.680",
        title: "Data-retention rules",
        description:
          "Define retention of supported data categories.",
      },
      {
        id: "V1.685",
        title: "Incident-response foundation",
        description:
          "Define the handling of security or privacy issues.",
      },
      {
        id: "V1.690",
        title: "Beta release testing",
        description:
          "Test supported end-to-end workflows.",
      },
      {
        id: "V1.699",
        title: "Closed Beta readiness review",
        description:
          "Approve or defer wider testing.",
      },
      {
        id: "V1.700",
        title: "Closed Beta milestone",
        description:
          "Confirm that the app is ready for a broader but controlled adult beta. Scope and platforms must be defined, onboarding and help must not assume personal contact, and privacy, incident and rollback processes must exist.",
      },
    ],
  },

  {
    id: "beta-validation",
    title: "Beta Validation",
    milestone: "V1.800",
    description:
      "Validate the app with a controlled group beyond close testers, review activation and workflow completion, resolve prioritised issues, and determine whether public-release preparation can begin.",
    steps: [
      {
        id: "V1.701",
        title: "Controlled beta launch",
        description:
          "Begin access for the approved beta cohort.",
      },
      {
        id: "V1.710",
        title: "Beta activation review",
        description:
          "Measure whether users reach the core workflow.",
      },
      {
        id: "V1.720",
        title: "Workflow abandonment review",
        description:
          "Identify where users fail to complete actions.",
      },
      {
        id: "V1.730",
        title: "Beta support review",
        description:
          "Analyse recurring support needs.",
      },
      {
        id: "V1.740",
        title: "Performance under beta use",
        description:
          "Review loading, queries and failures.",
      },
      {
        id: "V1.750",
        title: "Long-term account-data review",
        description:
          "Check growing user histories.",
      },
      {
        id: "V1.760",
        title: "Beta accessibility feedback",
        description:
          "Review reported access problems.",
      },
      {
        id: "V1.770",
        title: "Beta privacy feedback",
        description:
          "Identify unclear data use or controls.",
      },
      {
        id: "V1.780",
        title: "Beta issue-resolution cycle",
        description:
          "Resolve prioritised defects and usability problems.",
      },
      {
        id: "V1.790",
        title: "V1 scope-lock proposal",
        description:
          "Propose the final public-release feature boundary.",
      },
      {
        id: "V1.799",
        title: "Beta validation review",
        description:
          "Determine whether public-release preparation can begin.",
      },
      {
        id: "V1.800",
        title: "Beta Validation milestone",
        description:
          "Confirm that the app has supported a controlled group beyond close testers. Core workflows must be understandable, accumulated data must remain stable, performance must be acceptable, and release-critical work must be separated from post-V1 enhancements.",
      },
    ],
  },

  {
    id: "public-release-candidate",
    title: "Public Release Candidate",
    milestone: "V1.900",
    description:
      "Freeze the V1 scope, resolve release-critical defects, complete final security, privacy, accessibility and performance reviews, and prepare the first feature-complete public release candidate.",
    steps: [
      {
        id: "V1.801",
        title: "V1 feature freeze",
        description:
          "Stop adding non-critical V1 features.",
      },
      {
        id: "V1.810",
        title: "Release-critical defect list",
        description:
          "Identify every problem blocking public readiness.",
      },
      {
        id: "V1.820",
        title: "Security review",
        description:
          "Review authentication, policies, secrets and attack surfaces.",
      },
      {
        id: "V1.830",
        title: "Privacy and retention review",
        description:
          "Finalise data use, retention, export and deletion.",
      },
      {
        id: "V1.840",
        title: "Accessibility conformance review",
        description:
          "Conduct the agreed final accessibility assessment.",
      },
      {
        id: "V1.850",
        title: "Production performance review",
        description:
          "Confirm acceptable behaviour in production.",
      },
      {
        id: "V1.860",
        title: "Production monitoring and alerts",
        description:
          "Establish operational alerts and failure visibility.",
      },
      {
        id: "V1.870",
        title: "Public onboarding polish",
        description:
          "Finalise onboarding for users with no prior context.",
      },
      {
        id: "V1.875",
        title: "Public help content",
        description:
          "Prepare concise help for supported functions.",
      },
      {
        id: "V1.880",
        title: "Privacy notice finalisation",
        description:
          "Complete public-facing privacy information.",
      },
      {
        id: "V1.885",
        title: "Terms and disclaimer finalisation",
        description:
          "Complete product terms and limitations.",
      },
      {
        id: "V1.890",
        title: "App metadata and release presentation",
        description:
          "Prepare product descriptions and release material.",
      },
      {
        id: "V1.895",
        title: "Release Candidate regression test",
        description:
          "Retest every release-critical workflow.",
      },
      {
        id: "V1.899",
        title: "Release Candidate approval review",
        description:
          "Decide whether the build can become the release candidate.",
      },
      {
        id: "V1.900",
        title: "Public Release Candidate milestone",
        description:
          "Confirm that the first public version is feature-complete and scope-frozen. Critical functionality must pass regression testing, with public onboarding, help, privacy information and product-boundary information ready.",
      },
    ],
  },

  {
    id: "public-readiness",
    title: "V1 Public-Ready",
    milestone: "V2.000",
    description:
      "Validate the release candidate in production configuration, resolve final release-blocking findings, confirm support and recovery processes, and approve the standalone V1 Athlete App as public-ready.",
    steps: [
      {
        id: "V1.901",
        title: "Release Candidate deployment",
        description:
          "Deploy the candidate into production configuration.",
      },
      {
        id: "V1.910",
        title: "Production smoke testing",
        description:
          "Verify critical workflows in the release environment.",
      },
      {
        id: "V1.920",
        title: "Account lifecycle validation",
        description:
          "Test signup, verification, recovery, use and deletion.",
      },
      {
        id: "V1.930",
        title: "Data lifecycle validation",
        description:
          "Verify creation, editing, export, retention and deletion.",
      },
      {
        id: "V1.940",
        title: "Final security findings resolution",
        description:
          "Resolve release-blocking security issues.",
      },
      {
        id: "V1.945",
        title: "Final privacy findings resolution",
        description:
          "Resolve release-blocking privacy issues.",
      },
      {
        id: "V1.950",
        title: "Final accessibility findings resolution",
        description:
          "Resolve agreed accessibility blockers.",
      },
      {
        id: "V1.955",
        title: "Final performance findings resolution",
        description:
          "Resolve release-blocking performance problems.",
      },
      {
        id: "V1.960",
        title: "Support-readiness check",
        description:
          "Confirm that user problems can be received and handled.",
      },
      {
        id: "V1.965",
        title: "Incident and rollback rehearsal",
        description:
          "Test the response to a serious release problem.",
      },
      {
        id: "V1.970",
        title: "Final backup and recovery check",
        description:
          "Confirm the production recovery approach.",
      },
      {
        id: "V1.975",
        title: "Launch-scope confirmation",
        description:
          "Confirm which functions will be publicly supported.",
      },
      {
        id: "V1.980",
        title: "Deferred-feature review",
        description: "Hide or clearly mark unfinished future features.",
      },
      {
        id: "V1.985",
        title: "Final release notes",
        description: "Document V1 capabilities, limitations and known issues.",
      },
      {
        id: "V1.990",
        title: "Founder release review",
        description: "Review the complete V1 acceptance criteria.",
      },
      {
        id: "V1.995",
        title: "Public-readiness approval",
        description: "Decide whether the app meets the V1 standard.",
      },
      {
        id: "V1.998",
        title: "V1 release build",
        description: "Create and identify the approved V1 build.",
      },
      {
        id: "V1.999",
        title: "V1 Athlete App complete and public-ready",
        description: "Confirm that the standalone adult Athlete App has completed its first full product-development cycle. Core workflows must be usable, tested and supported; release-critical security, privacy, accessibility and performance findings must be resolved; and monitoring, incident-response and rollback arrangements must exist. Public launch remains a separate founder decision.",
      },
      {
        id: "V2.000",
        title: "V2 development boundary",
        description: "Confirm that the standalone V1 Athlete App is complete and public-ready, closing the V1 development cycle and establishing the starting boundary for Version 2 development. Public launch remains a separate founder decision.",
      },
    ],
  },

]

const DEFAULT_CURRENT_STEP = "V1.049"
const CURRENT_STEP_STORAGE_KEY = "roadmap-current-step"

export const CURRENT_STEP =
  localStorage.getItem(CURRENT_STEP_STORAGE_KEY) ??
  DEFAULT_CURRENT_STEP

export function advanceCurrentStep() {
  const allRoadmapSteps = roadmapGroups.flatMap(
    (group) => group.steps
  )

  const currentIndex = allRoadmapSteps.findIndex(
    (step) => step.id === CURRENT_STEP
  )

  if (currentIndex === -1) {
    throw new Error(
      `Current roadmap step "${CURRENT_STEP}" was not found.`
    )
  }

  const followingStep = allRoadmapSteps[currentIndex + 1]

  if (!followingStep) {
    return
  }

  localStorage.setItem(
    CURRENT_STEP_STORAGE_KEY,
    followingStep.id
  )

  window.location.reload()
}
export function undoCurrentStep() {
  const allRoadmapSteps = roadmapGroups.flatMap(
    (group) => group.steps
  )

  const currentIndex = allRoadmapSteps.findIndex(
    (step) => step.id === CURRENT_STEP
  )

  if (currentIndex <= 0) {
    return
  }

  const previousStep = allRoadmapSteps[currentIndex - 1]

  localStorage.setItem(
    CURRENT_STEP_STORAGE_KEY,
    previousStep.id
  )

  window.location.reload()
}

export function resetCurrentStep() {
  const shouldReset = window.confirm(
    `Reset roadmap progress to ${DEFAULT_CURRENT_STEP}?`
  )

  if (!shouldReset) {
    return
  }

  localStorage.removeItem(
    CURRENT_STEP_STORAGE_KEY
  )

  window.location.reload()
}