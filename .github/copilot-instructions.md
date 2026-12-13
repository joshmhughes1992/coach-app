# Coach App Repository Instructions

## Mandatory Reading

Before substantial planning, auditing, implementation, validation, or release work, review:

1. Repository Instructions
2. Decision Log
3. Roadmap
4. Project Handover
5. Release Checklist
6. Credit Tracking
7. Development Playbook

---

## Authority and Precedence

The Development Playbook is the authoritative source for workflow, approvals, validation, AI-credit governance, Git processes, UX standards, and documentation governance.

Do not override Playbook guidance unless a documented Coach App requirement explicitly differs.

Precedence order:

1. Safety, privacy, and security requirements
2. Explicit user instructions
3. Coach App repository instructions
4. Approved roadmap and decisions
5. Development Playbook
6. General conventions

## Autonomous Validation Policy

### Validation Command Pre-Approval

Within an approved implementation package, the following validation
activities are pre-approved:

- npm test
- npm run build
- npm run lint
- git status
- git status --short
- git --no-pager diff
- git --no-pager diff --stat
- git --no-pager diff --check
- git --no-pager diff --cached
- git --no-pager diff --cached --stat
- git --no-pager diff --cached --check

These commands are considered read-only validation activities.

Git mutation commands remain approval-gated:
- git add
- git commit
- git push
- git tag

### Test Failure Policy

Within an approved implementation package:

- One automatic rerun is permitted when a failure appears transient, environmental, timing-related, or otherwise plausibly flaky.
- If the same test fails twice, the failure must be treated as genuine.
- One focused diagnosis is permitted.
- One bounded correction within approved scope is permitted.
- After correction, rerun the nearest relevant tests first.
- Run the full validation suite only after focused tests pass.
- Repeated retry loops are not permitted.

## Product Purpose

Coach App is a private coaching and self-monitoring platform that helps athletes:

- plan training
- log activity and sessions
- track goals
- review progress
- receive evidence-based coaching guidance

The product is not a social network. Social feeds, public profiles, follower systems, activity sharing, and competitive social rankings are out of scope unless explicitly approved.

---

## Governance Documents

Authoritative documents:

- Roadmap = future work
- Decision Log = approved decisions
- Project Handover = project state
- Release Checklist = release readiness
- Credit Tracking = AI-credit attribution

---

## Product Principles

### Platform Strategy

- Use the generic "Coach App" name until branding is approved.
- Deliver a mobile-first experience with strong browser support.
- Support desktop, laptop, tablet, and phone users.
- Prefer responsive shared layouts over platform-specific implementations.

### Roadmap Discipline

- Work only on approved roadmap scope.
- Respect approved deferrals and future-work boundaries.
- Do not consume intentional roadmap numbering gaps.
- Modify `src/data/roadmapData.ts` only when explicitly requested.

### Existing Behaviour

- Preserve existing functionality unless approved scope explicitly replaces it.
- Prefer honest empty states over fabricated content.
- Treat unapproved ideas as backlog items.

---

## Domain Principles

### Multi-Activity Design

- Prefer activity-neutral architecture.
- Avoid unnecessary strength-specific assumptions.
- Use category-specific language only where appropriate.

### Terminology

Prefer:

- Athlete
- Goal
- Activity
- Session
- Training Profile

### Evidence-Based Guidance

Clearly distinguish:

- observed data
- user-entered data
- calculations
- estimates
- recommendations

Do not invent data, history, progress, coaching evidence, readiness metrics, or unsupported recommendations.

---

## Privacy and Security

- Preserve account ownership boundaries.
- Maintain authentication, access-control, routing, and RLS protections.
- Do not expose private athlete data or cross-account information.
- Do not expose credentials, secrets, tokens, or sensitive implementation details.
- Preserve onboarding and profile ownership behaviour.
- Use safe user-facing error handling.

---

## Youth Athlete Safeguards

Youth protections are mandatory.

Do not introduce:

- pressure-based coaching
- readiness claims
- recovery claims
- injury-risk predictions
- medical conclusions
- health-status assumptions

---

## Data Constraints

Without explicit approval:

- do not alter onboarding completion rules
- do not migrate local data into Supabase
- do not convert local-first features into cloud-synchronised features
- do not change storage models or persistence behaviour

The authenticated profile record remains the authority for onboarding completion.

---

## UX Principles

- Use neutral athlete-focused language.
- Prefer coaching guidance over motivational pressure.
- Keep "Start training" as the primary forward-looking action unless roadmap scope changes it.
- Prefer clear next actions over complex navigation.
- Avoid duplicated headings and excessive visual density.
- Maintain accessibility, keyboard navigation, visible focus states, and responsive layouts.
- Avoid page-level horizontal overflow.
- Preserve user-entered name capitalisation.
- Prefer activity-neutral user-facing language.

---

## Technical Constraints

- Use the Supabase publishable key only in browser code.
- Never expose service-role keys, secrets, or environment credentials.
- Authenticated users must only access their own data.

---

## Approval Boundaries

Stop and request approval before proceeding with:

- schema changes
- migrations
- authentication or authorisation changes
- RLS changes
- ownership-model changes
- onboarding redesign
- storage-model changes
- hosted-data mutation beyond approved scope
- architecture changes outside the approved roadmap item

Treat these as architectural decisions, not implementation details.