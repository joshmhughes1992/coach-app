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

### Autonomous Validation Policy

#### Validation Command Pre-Approval

Within an approved implementation package, only the following exact terminal commands are pre-approved:

- npm test
- npm test -- <one or more explicit test file paths>
where every supplied path ends with:
.test.ts
.test.tsx
.spec.ts
.spec.tsx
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

Argument Exception

Only npm test may be executed with one or more explicit test-file-path arguments ending in:
- .test.ts
- .test.tsx
- .spec.ts
- .spec.tsx

The following remain unapproved unless explicitly authorised:
- npm test -- --watch
- npm test -- --coverage
- npm test -- --ui
- npm test -- --reporter=...
- npm test -- <other non-path arguments>

All other approved commands remain exact-match commands.

Arguments, flags, variants, aliases and command substitutions remain unapproved unless explicitly listed.

These commands are considered read-only validation activities.
Git mutation commands remain approval-gated:
- git add
- git commit
- git push
- git tag

#### Terminal Approval Guidance

##### Approved Command Principle

The approved command list above is exhaustive.
Any terminal command not explicitly listed above requires approval before execution.
The agent must not infer approval from:
- similarity
- command variants
- command aliases
- command flags
- command prefixes
- historical usage
- apparent read-only behaviour

Examples which remain unapproved unless explicitly approved:
- npm test -- --watch
- npm run test
- npm run typecheck
- git status -sb
- git diff
- git log
- git show
- pnpm test
- npx commands
- PowerShell scripts
- Bash scripts

##### Multi-Command Rule
Terminal input must be evaluated as a whole command block.
If a terminal line contains multiple commands joined by:
- ;
- &&
- ||
- |
- command substitution
- scripts
- functions
- aliases
then every command contained within that terminal line must be individually approved.
Approval is all-or-nothing.
If any command within a multi-command block is unapproved:
STOP and request approval before executing the entire block.
Do not split, rewrite, reinterpret, simplify or partially execute commands in order to bypass approval requirements.

##### Script, Function and Alias Rule
Scripts, functions and aliases are not automatically approved merely because they may expand into approved commands.
Their underlying command contents must be explicitly approved before execution.
If command expansion cannot be fully verified, treat the command as unapproved.

##### Uncertainty Rule
If the agent is unsure whether a command, command variant, command chain, script, alias, function or terminal block is covered by the approved list, treat it as unapproved and request approval.

##### Approval Rule
A command may be executed only if:

1. The exact command appears in the approved command list.
2. Every command contained within the terminal block is also approved.

Otherwise STOP and request approval.

##### Repository Inspection Rule

Repository file reads, repository searches and file discovery performed through normal agent tooling are approved within an authorised package.

This approval applies only to repository inspection tools and does not extend to terminal commands.

Terminal approval rules continue to apply independently.

##### Approval Boundary Precedence

These command-approval rules do not override Approval Boundaries.
Approval remains mandatory for:
- schema changes
- migrations
- authentication changes
- authorisation changes
- RLS changes
- ownership-model changes
- onboarding redesign
- storage-model changes
- hosted-data mutation
- architecture changes outside approved scope
even if a command would otherwise be approved.

##### Scope Expansion Rule

Approved commands grant permission to execute commands only.
They do not grant permission to expand scope.
If work expands beyond:
- the approved roadmap step
- the approved implementation package
- the approved file set
- the approved architecture boundaries
STOP and request approval.
Command approval does not imply scope approval.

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

