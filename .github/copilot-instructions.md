# Coach App Copilot Instructions

## Project

Coach App is an Athlete Development Platform built with React, TypeScript, Vite, Supabase, Git and GitHub.

The product should help answer:

"What should this athlete do next?"

The immediate founder objective is to make Coach App preferable to Excel for recording and reviewing personal training.

## Product terminology

Prefer these terms:

- Athlete
- Goal
- Activity
- Session
- Training Profile

Do not make "lift", "workout", or powerlifting-specific concepts central to the overall architecture.

Do not introduce social-network features such as likes, comments, followers, friend requests, social feeds, public profiles, or general messaging.

Evaluate features against whether they help an athlete:

- Train
- Recover
- Plan
- Perform
- Reflect

## Development approach

Follow the roadmap in src/data/roadmapData.ts.

Implement one focused roadmap item at a time.

Do not create filler tasks simply to use every available roadmap number.

Preserve existing behaviour unless the requested change explicitly replaces it.

Reuse existing components, utilities, types, services, styles, and patterns before creating alternatives.

Do not refactor unrelated code.

If a task reveals a larger architectural requirement, stop and report it rather than silently expanding the scope.

Prefer the smallest safe change that satisfies the requested acceptance criteria.

## Current development priorities

The current development sequence is:

1. Complete the V1.030 Authentication checkpoint.
2. Build the V1.060 Dashboard checkpoint.
3. Build the V1.100 Training Sessions checkpoint.
4. Progress towards V1.200 Stable Personal Alpha.
5. Treat V1.300 as a stretch target after V1.200 is stable.

The immediate product goal is to replace the founder's existing Excel-based personal training workflow.

Do not prioritise readiness, advanced analytics, AI coaching, coach accounts, nutrition, or team management ahead of the core training-recording workflow unless explicitly requested.

## Validation

Use proportionate validation.

For a small visual or text change:

- Perform the relevant visual check.
- Run git diff --check.
- Run build or lint only if the change could affect syntax or functionality.

For a focused logic change:

- Run relevant tests where available.
- Run npm run build.
- Run npm run lint.
- Run git diff --check.

For an Agent or multi-file change:

- Run relevant automated tests.
- Run npm run build.
- Run npm run lint.
- Run git diff --check.
- Perform browser or viewport checks only when responsive layout or interactions are affected.

## Scope control

Do not perform repository-wide reviews unless explicitly requested.

Do not modify files unrelated to the requested task.

Do not install packages unless the requested implementation requires them.

Do not change database tables, Supabase policies, authentication behaviour, routes, or stored-data formats without reporting the requirement first.

When a database migration or saved-data migration is required, explain the impact before implementing it.

## Completion report

At the end of an implementation, report only:

- Files changed
- Behaviour implemented
- Validation completed
- Validation failures
- Manual checks still required
- Unresolved risks

Keep the report concise and do not repeat the full task.
