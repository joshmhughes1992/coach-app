export type StepStatus =
  | "complete"
  | "active"
  | "upcoming";

export interface DevelopmentProgressStep {
  id: string;
  title: string;
  description: string;
}

export interface DevelopmentProgressGroup {
  id: string;
  title: string;
  milestone: string;
  description: string;
  steps: DevelopmentProgressStep[];
}

export interface ReleaseTarget {
  id: string
  title: string
}

export const releaseTargets: ReleaseTarget[] = [
  { id: "V0.1.0", title: "V0.1.0 Foundation" },
  { id: "V0.2.0", title: "V0.2.0 Authentication" },
  { id: "V0.3.0", title: "V0.3.0 Core Training MVP" },
  { id: "V0.4.0", title: "V0.4.0 Historical Performance & Records" },
  { id: "V0.5.0", title: "V0.5.0 Personal Alpha" },
  { id: "V0.6.0", title: "V0.6.0 Training Planning" },
  { id: "V0.7.0", title: "V0.7.0 Strength Tracking" },
  { id: "V0.8.0", title: "V0.8.0 Goals, Multi-Activity & Analytics" },
  { id: "V0.9.0", title: "V0.9.0 Release Readiness" },
  { id: "V1.0.0", title: "V1.0.0 Trusted Closed Alpha" },
  { id: "V1.1.0", title: "V1.1.0 Stable Closed Alpha" },
  { id: "V1.2.0", title: "V1.2.0 Closed Beta" },
  { id: "V1.5.0", title: "V1.5.0 Public Release Candidate" },
  { id: "V2.0.0", title: "V2.0.0 Public Athlete Platform" },
  { id: "V2.1.0", title: "V2.1.0 Platform Operations & Hardening" },
  { id: "V2.2.0", title: "V2.2.0 Usability Refinement" },
  { id: "V2.3.0", title: "V2.3.0 Training Journal" },
  { id: "V2.4.0", title: "V2.4.0 Advanced Insights" },
  { id: "V3.0.0", title: "V3.0.0 Youth Athlete Experience" },
  { id: "V4.0.0", title: "V4.0.0 Coaching Platform Foundation" },
  { id: "V4.1.0", title: "V4.1.0 Coach Programming" },
  { id: "V4.2.0", title: "V4.2.0 Coaching Operations" },
  { id: "V5.0.0", title: "V5.0.0 Commercial Foundation" },
  { id: "V5.1.0", title: "V5.1.0 Wearables & Integrations" },
  { id: "V6.0.0", title: "V6.0.0 Multi-Coach Ecosystem" },
]

type MilestoneTuple = readonly [id: string, title: string]

const progressStep = ([id, title]: MilestoneTuple): DevelopmentProgressStep => ({
  id,
  title,
  description: title,
})

const progressGroup = (
  id: string,
  title: string,
  milestone: string,
  description: string,
  milestones: readonly MilestoneTuple[],
): DevelopmentProgressGroup => ({
  id,
  title,
  milestone,
  description,
  steps: milestones.map(progressStep),
})

export const developmentProgressGroups: DevelopmentProgressGroup[] = [
  progressGroup(
    "g1-governance",
    "G1.0 Governance Realignment",
    "G1.9",
    "Bring the repository into alignment with the Development Playbook, establish documentation ownership and prepare the project for resumed development.",
    [
      ["G1.1", "Documentation Foundation"],
      ["G1.2", "Decision Log Migration"],
      ["G1.3", "Project Handover Foundation"],
      ["G1.4", "Release Governance"],
      ["G1.5", "Roadmap Rebuild"],
      ["G1.6", "Repository Instruction Alignment"],
      ["G1.7", "Repository State Verification"],
      ["G1.8", "RoadmapData Audit"],
      ["G1.9", "Read-Only Alignment Audit"],
    ],
  ),
  progressGroup(
    "v0-1-foundation",
    "V0.1.0 Foundation",
    "V0.1.6",
    "Create a stable technical foundation, repository structure, environment configuration, database foundation and development workflow.",
    [
      ["V0.1.1", "Foundation Audit"],
      ["V0.1.2", "Foundation Architecture"],
      ["V0.1.3", "Database & Environment Foundation"],
      ["V0.1.4", "Development Workflow"],
      ["V0.1.5", "Foundation Validation"],
      ["V0.1.6", "Foundation Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-2-authentication",
    "V0.2.0 Authentication",
    "V0.2.6",
    "Create secure onboarding, account management, profile routing and session handling.",
    [
      ["V0.2.1", "Authentication Audit"],
      ["V0.2.2", "Authentication Foundation"],
      ["V0.2.3", "Profile Routing"],
      ["V0.2.4", "Session Handling"],
      ["V0.2.5", "Authentication Validation"],
      ["V0.2.6", "Authentication Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-3-core-training-mvp",
    "V0.3.0 Core Training MVP",
    "V0.3.6",
    "Deliver the first complete athlete workflow capable of logging and reviewing real training.",
    [
      ["V0.3.1", "Dashboard MVP"],
      ["V0.3.2", "Activity Logging"],
      ["V0.3.3", "Session History"],
      ["V0.3.4", "Profile Experience"],
      ["V0.3.5", "MVP Validation"],
      ["V0.3.6", "MVP Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-4-historical-performance",
    "V0.4.0 Historical Performance & Records",
    "V0.4.8",
    "Allow athletes to record and review previous achievements, training history and personal records.",
    [
      ["V0.4.1", "Historical Performance Foundation"],
      ["V0.4.2", "Historical Activity Entry"],
      ["V0.4.3", "Historical Date Precision"],
      ["V0.4.4", "Result Confidence & Verification"],
      ["V0.4.5", "Personal Records Foundation"],
      ["V0.4.6", "Performance History"],
      ["V0.4.7", "Historical Validation"],
      ["V0.4.8", "Historical Records Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-5-personal-alpha",
    "V0.5.0 Personal Alpha",
    "V0.5.6",
    "Begin genuine real-world platform use by the founder.",
    [
      ["V0.5.1", "Personal Alpha Launch"],
      ["V0.5.2", "Founder Daily Use"],
      ["V0.5.3", "Workflow Friction Review"],
      ["V0.5.4", "Personal Alpha Refinement"],
      ["V0.5.5", "Data Reliability Review"],
      ["V0.5.6", "Personal Alpha Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-6-training-planning",
    "V0.6.0 Training Planning",
    "V0.6.9",
    "Allow athletes to plan future activity and compare planned and completed training.",
    [
      ["V0.6.1", "Planned Session Foundation"],
      ["V0.6.2", "Future Activity Scheduling"],
      ["V0.6.3", "Session Calendar"],
      ["V0.6.4", "Planned vs Completed Review"],
      ["V0.6.5", "Recurring Sessions"],
      ["V0.6.6", "Training Blocks"],
      ["V0.6.7", "Program Templates"],
      ["V0.6.8", "Validation"],
      ["V0.6.9", "Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-7-strength-tracking",
    "V0.7.0 Strength Tracking",
    "V0.7.6",
    "Create reliable strength tracking, records, targets and progression visibility.",
    [
      ["V0.7.1", "Tracked Lifts"],
      ["V0.7.2", "Strength Records"],
      ["V0.7.3", "Targets"],
      ["V0.7.4", "Progress Tracking"],
      ["V0.7.5", "Validation"],
      ["V0.7.6", "Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-8-goals-multi-activity",
    "V0.8.0 Goals, Multi-Activity & Analytics",
    "V0.8.16",
    "Expand beyond strength into a complete multi-activity athlete platform with goals, records and reporting.",
    [
      ["V0.8.1", "Goal Framework"],
      ["V0.8.2", "Strength Goals"],
      ["V0.8.3", "Running Goals"],
      ["V0.8.4", "Running Records"],
      ["V0.8.5", "Running Performance History"],
      ["V0.8.6", "Distance Records"],
      ["V0.8.7", "Pace Records"],
      ["V0.8.8", "Conditioning Activities"],
      ["V0.8.9", "Mobility Activities"],
      ["V0.8.10", "Fitness Testing Activities"],
      ["V0.8.11", "Sport Practice Activities"],
      ["V0.8.12", "Cross-Activity Records"],
      ["V0.8.13", "Analytics Foundation"],
      ["V0.8.14", "Progress Reporting"],
      ["V0.8.15", "Validation"],
      ["V0.8.16", "Checkpoint"],
    ],
  ),
  progressGroup(
    "v0-9-release-readiness",
    "V0.9.0 Release Readiness",
    "V0.9.9",
    "Prepare the platform for external users while establishing premium and coach foundations.",
    [
      ["V0.9.1", "Reliability Hardening"],
      ["V0.9.2", "Security Review"],
      ["V0.9.3", "Privacy Review"],
      ["V0.9.4", "Accessibility Review"],
      ["V0.9.5", "Entitlement Framework"],
      ["V0.9.6", "Premium Capability Framework"],
      ["V0.9.7", "Coach Foundation Framework"],
      ["V0.9.8", "Release Validation"],
      ["V0.9.9", "Release Readiness Checkpoint"],
    ],
  ),
  progressGroup(
    "v1-0-trusted-alpha",
    "V1.0.0 Trusted Closed Alpha",
    "V1.0.6",
    "Release the platform to trusted athletes, friends, training partners and team members for real-world testing.",
    [
      ["V1.0.1", "Closed Alpha Launch"],
      ["V1.0.2", "Feedback Collection"],
      ["V1.0.3", "Usage Analysis"],
      ["V1.0.4", "Critical Improvements"],
      ["V1.0.5", "Validation"],
      ["V1.0.6", "V1.0.0 Approval"],
    ],
  ),
  progressGroup(
    "v1-1-stable-alpha",
    "V1.1.0 Stable Closed Alpha",
    "V1.1.6",
    "Validate repeat usage and improve stability across multiple real users.",
    [
      ["V1.1.1", "Extended Usage"],
      ["V1.1.2", "Onboarding Improvements"],
      ["V1.1.3", "Workflow Improvements"],
      ["V1.1.4", "Reliability Improvements"],
      ["V1.1.5", "Validation"],
      ["V1.1.6", "Approval"],
    ],
  ),
  progressGroup(
    "v1-2-closed-beta",
    "V1.2.0 Closed Beta",
    "V1.2.6",
    "Expand the testing audience and validate broader use patterns before public release.",
    [
      ["V1.2.1", "Beta Preparation"],
      ["V1.2.2", "Wider Tester Access"],
      ["V1.2.3", "Feedback Processes"],
      ["V1.2.4", "Beta Validation"],
      ["V1.2.5", "Scope Lock Review"],
      ["V1.2.6", "Approval"],
    ],
  ),
  progressGroup(
    "v1-5-release-candidate",
    "V1.5.0 Public Release Candidate",
    "V1.5.9",
    "Complete public-release requirements and prepare the platform for launch.",
    [
      ["V1.5.1", "Feature Freeze"],
      ["V1.5.2", "Billing Integration"],
      ["V1.5.3", "Upgrade & Downgrade Flows"],
      ["V1.5.4", "Customer Portal"],
      ["V1.5.5", "Security Validation"],
      ["V1.5.6", "Privacy Validation"],
      ["V1.5.7", "Accessibility Validation"],
      ["V1.5.8", "Release Candidate Validation"],
      ["V1.5.9", "Approval"],
    ],
  ),
  progressGroup(
    "v2-0-public-athlete-platform",
    "V2.0.0 Public Athlete Platform",
    "V2.0.5",
    "Launch the complete multi-activity athlete platform publicly with free and premium athlete offerings.",
    [
      ["V2.0.1", "Public Release Launch"],
      ["V2.0.2", "Free Athlete Tier"],
      ["V2.0.3", "Premium Athlete Tier"],
      ["V2.0.4", "Launch Monitoring"],
      ["V2.0.5", "Early Release Validation"],
    ],
  ),
  progressGroup(
    "v2-1-platform-operations",
    "V2.1.0 Platform Operations & Hardening",
    "V2.1.6",
    "Strengthen the public athlete platform using evidence gathered from real-world usage.",
    [
      ["V2.1.1", "Monitoring"],
      ["V2.1.2", "Reliability Improvements"],
      ["V2.1.3", "User-Reported Accessibility"],
      ["V2.1.4", "Privacy Improvements"],
      ["V2.1.5", "Security Hardening"],
      ["V2.1.6", "Validation"],
    ],
  ),
  progressGroup(
    "v2-2-usability",
    "V2.2.0 Usability Refinement",
    "V2.2.6",
    "Reduce friction and improve efficiency for everyday athlete use.",
    [
      ["V2.2.1", "Workflow Review"],
      ["V2.2.2", "Session Entry Optimisation"],
      ["V2.2.3", "Navigation Improvements"],
      ["V2.2.4", "Mobile Improvements"],
      ["V2.2.5", "Desktop Improvements"],
      ["V2.2.6", "Validation"],
    ],
  ),
  progressGroup(
    "v2-3-training-journal",
    "V2.3.0 Training Journal",
    "V2.3.5",
    "Allow athletes to maintain private reflections alongside training and activity history.",
    [
      ["V2.3.1", "Journal Foundation"],
      ["V2.3.2", "Session Linking"],
      ["V2.3.3", "Reflection History"],
      ["V2.3.4", "Journal Search"],
      ["V2.3.5", "Validation"],
    ],
  ),
  progressGroup(
    "v2-4-advanced-insights",
    "V2.4.0 Advanced Insights",
    "V2.4.6",
    "Provide richer multi-activity athlete reporting while preserving safe coaching boundaries.",
    [
      ["V2.4.1", "Frequency Insights"],
      ["V2.4.2", "Volume Insights"],
      ["V2.4.3", "Consistency Insights"],
      ["V2.4.4", "Historical Trends"],
      ["V2.4.5", "Insight Safety Review"],
      ["V2.4.6", "Validation"],
    ],
  ),
  progressGroup(
    "v3-0-youth-athlete",
    "V3.0.0 Youth Athlete Experience",
    "V3.0.11",
    "Create a dedicated youth-athlete experience with appropriate protections and safeguards.",
    [
      ["V3.0.1", "Youth Athlete Audit"],
      ["V3.0.2", "Youth Onboarding"],
      ["V3.0.3", "Youth Profile Rules"],
      ["V3.0.4", "Youth Goal Framework"],
      ["V3.0.5", "Youth Bodyweight Safeguards"],
      ["V3.0.6", "Youth Readiness Safeguards"],
      ["V3.0.7", "Youth Recommendation Rules"],
      ["V3.0.8", "Youth Privacy Controls"],
      ["V3.0.9", "Guardian Visibility Review"],
      ["V3.0.10", "Validation"],
      ["V3.0.11", "Release"],
    ],
  ),
  progressGroup(
    "v4-0-coaching-foundation",
    "V4.0.0 Coaching Platform Foundation",
    "V4.0.7",
    "Introduce Coach-Athlete relationships and assignment workflows.",
    [
      ["V4.0.1", "Coach-Athlete Relationships"],
      ["V4.0.2", "Coach Permissions"],
      ["V4.0.3", "Session Assignment"],
      ["V4.0.4", "Programming Delivery"],
      ["V4.0.5", "Change History"],
      ["V4.0.6", "Validation"],
      ["V4.0.7", "Release"],
    ],
  ),
  progressGroup(
    "v4-1-coach-programming",
    "V4.1.0 Coach Programming",
    "V4.1.6",
    "Provide reusable programming workflows and training planning for coaches.",
    [
      ["V4.1.1", "Coach Templates"],
      ["V4.1.2", "Program Blocks"],
      ["V4.1.3", "Athlete Assignment"],
      ["V4.1.4", "Planned vs Completed Analysis"],
      ["V4.1.5", "Coach Reviews"],
      ["V4.1.6", "Validation"],
    ],
  ),
  progressGroup(
    "v4-2-coaching-operations",
    "V4.2.0 Coaching Operations",
    "V4.2.6",
    "Support day-to-day coaching management and athlete oversight.",
    [
      ["V4.2.1", "Coach Dashboard"],
      ["V4.2.2", "Athlete Overview"],
      ["V4.2.3", "Coach Notifications"],
      ["V4.2.4", "Relationship Management"],
      ["V4.2.5", "Permissions Review"],
      ["V4.2.6", "Validation"],
    ],
  ),
  progressGroup(
    "v5-0-commercial-foundation",
    "V5.0.0 Commercial Foundation",
    "V5.0.5",
    "Expand commercial capabilities beyond athlete subscriptions.",
    [
      ["V5.0.1", "Subscription Expansion"],
      ["V5.0.2", "Coach Commercial Model"],
      ["V5.0.3", "Capability Controls"],
      ["V5.0.4", "Entitlement Expansion"],
      ["V5.0.5", "Validation"],
    ],
  ),
  progressGroup(
    "v5-1-wearables-integrations",
    "V5.1.0 Wearables & Integrations",
    "V5.1.6",
    "Connect external activity platforms and health ecosystems.",
    [
      ["V5.1.1", "Activity Import Framework"],
      ["V5.1.2", "Garmin Integration"],
      ["V5.1.3", "Strava Integration"],
      ["V5.1.4", "Apple Health Integration"],
      ["V5.1.5", "Google Fit Integration"],
      ["V5.1.6", "Validation"],
    ],
  ),
  progressGroup(
    "v6-0-multi-coach",
    "V6.0.0 Multi-Coach Ecosystem",
    "V6.0.6",
    "Support coaching organisations and collaborative coaching environments.",
    [
      ["V6.0.1", "Multi-Coach Support"],
      ["V6.0.2", "Shared Coaching Organisations"],
      ["V6.0.3", "Athlete Transfers"],
      ["V6.0.4", "Team Management"],
      ["V6.0.5", "Organisation Permissions"],
      ["V6.0.6", "Validation"],
    ],
  ),
]

const DEFAULT_CURRENT_STEP = "G1.9"
const CURRENT_STEP_STORAGE_KEY = "development-progress-current-step"

const storedCurrentStep =
  localStorage.getItem(CURRENT_STEP_STORAGE_KEY)

export const CURRENT_STEP =
  storedCurrentStep &&
  !/^V1\.\d{3}$/.test(storedCurrentStep) &&
  storedCurrentStep !== "V2.000"
    ? storedCurrentStep
    : DEFAULT_CURRENT_STEP

export function advanceCurrentStep() {
  const allDevelopmentProgressSteps = developmentProgressGroups.flatMap(
    (group) => group.steps
  )

  const currentIndex = allDevelopmentProgressSteps.findIndex(
    (step) => step.id === CURRENT_STEP
  )

  if (currentIndex === -1) {
    throw new Error(
      `Current development progress step "${CURRENT_STEP}" was not found.`
    )
  }

  const followingStep = allDevelopmentProgressSteps[currentIndex + 1]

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
  const allDevelopmentProgressSteps = developmentProgressGroups.flatMap(
    (group) => group.steps
  )

  const currentIndex = allDevelopmentProgressSteps.findIndex(
    (step) => step.id === CURRENT_STEP
  )

  if (currentIndex <= 0) {
    return
  }

  const previousStep = allDevelopmentProgressSteps[currentIndex - 1]

  localStorage.setItem(
    CURRENT_STEP_STORAGE_KEY,
    previousStep.id
  )

  window.location.reload()
}

export function resetCurrentStep() {
  const shouldReset = window.confirm(
    `Reset development progress to ${DEFAULT_CURRENT_STEP}?`
  )

  if (!shouldReset) {
    return
  }

  localStorage.removeItem(
    CURRENT_STEP_STORAGE_KEY
  )

  window.location.reload()
}
