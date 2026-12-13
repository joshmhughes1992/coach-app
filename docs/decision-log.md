# Coach App Decision Log

## Purpose

This document records product, architecture, UX, privacy, security and roadmap decisions that have been approved for Coach App.

The roadmap owns future work.

The decision log owns what has been decided and why.

### Deferred Governance Item: Hosted Supabase Verification

Status:
Deferred

Context:
During V0.1.0 Foundation and V0.2.0 Authentication closure, repository validation completed successfully, including automated tests, linting, production build validation, documentation review and Git checkpoint review.

Attempted hosted Supabase verification could not proceed because:
- No linked Supabase project was configured locally.
- No Supabase access token was available.
- Docker was not running locally.

Decision:
The absence of local Supabase access was treated as an environment-governance limitation rather than evidence of an application defect.

Future Verification Scope:
- Authenticate Supabase CLI.
- Link the active hosted project.
- Review profiles table structure.
- Verify RLS configuration.
- Verify ownership policies.
- Verify authentication provider configuration.
- Verify redirect URL configuration.
- Confirm alignment between hosted configuration and repository assumptions.

Roadmap Impact:
No immediate roadmap impact.
V0.1.0 and V0.2.0 progression was not blocked.
Future hosted-environment reviews may be completed as a separate governance or security-verification activity.

# Product Identity

## DL-001
Decision:
Use the generic "Coach App" working name.

Rationale:
Branding will be determined later without constraining current development.

Status:
Active

---

## DL-002

Decision:
Coach App is an athlete-first platform.

Rationale:
The athlete experience is the primary product.
Coach functionality is an expansion layer introduced after athlete-platform maturity.

Status:
Active

---

## DL-003

Decision:
V1.0.0 represents Trusted Closed Alpha.

Rationale:
Version 1 should be the first stable release suitable for trusted external users rather than an internal development stage.

Status:
Active

---

## DL-004

Decision:
V2.0.0 represents Public Multi-Activity Athlete Platform

Rationale:
The first public release should provide a complete athlete experience rather than a strength-only product.

Status:
Active

---

# Architecture

## DL-005

Decision:
Coach App is a mobile-first multi-activity athlete platform.

Rationale:
Most athlete interactions are expected to occur on mobile devices, while desktop remains important for review, planning, administration and future coaching workflows.

Status:
Active

## DL-006

Decision:
Use a neutral multi-activity architecture.

Rationale:
The platform must support strength, running, conditioning, mobility, fitness testing and sport practice without treating strength as the only activity model.

Status:
Active

## DL-007

Decision:
Roadmap ownership resides in docs/roadmap.md.

Rationale:
The roadmap should no longer be treated as a requirements specification.

Status:
Active

## DL-008

Decision:
The Development Progress Tracker is a personal development-planning and visualisation tool and is not the authoritative project roadmap.

Rationale:
The tracker exists to visualise development progress, milestone completion and next-step visibility during development. It may contain tracker-specific structures and browser-persisted progress state.

The authoritative source for future work, approved milestone sequencing and roadmap ownership remains docs/roadmap.md.

Status:
Active

Ownership:
- docs/roadmap.md = authoritative roadmap
- development progress tracker = visualisation and progress-tracking aid
- decision-log.md = approved decisions

---

# Authentication

## DL-009

Decision:
Supabase Authentication is the authoritative authentication provider.

Rationale:
Authentication, onboarding routing and account ownership already depend on Supabase Auth.

Status:
Active

Source:
Current repository implementation. 

---

## DL-010

Decision:
Profiles determine onboarding completion.

Rationale:
A profiles record is the authoritative indicator of onboarding completion.

Status:
Active

Source:
Current repository implementation. 

---

# Data Ownership

## DL-011

Decision:
Account isolation is mandatory.

Rationale:
Athletes must never gain access to another athlete's data.

Status:
Active

Source:
Repository instructions. 

---

## DL-012

Decision:
Browser-local training data remains authoritative unless a future migration is explicitly approved.

Rationale:
The current platform architecture depends on local training storage.

Status:
Active

Source:
Current repository documentation. 

---

# Historical Performance

## DL-013

Decision:
Historical performance is a core capability.

Rationale:
Athletes frequently begin with existing records and achievements.
Historical entry must exist before broader public release.

Status:
Active

---

## DL-014

Decision:
Historical performance supports multiple levels of date precision.

Rationale:
Athletes may know an exact date, month or year only.

Status:
Active

---

## DL-015

Decision:
Historical performance supports confidence levels.

Rationale:
Historical achievements may be exact, estimated or verified.

Status:
Active

---

# Training Philosophy

## DL-016

Decision:
Planned activity and completed activity are separate concepts.

Rationale:
Planning must not overwrite actual training outcomes.

Status:
Active

---

## DL-017

Decision:
The platform supports future planned activity.

Rationale:
Planning is a core athlete workflow rather than an advanced coach-only feature.

Status:
Active

---

## DL-018

Decision:
Recurring sessions and training blocks are first-class planning concepts.

Rationale:
Training plans commonly repeat and form structured blocks.

Status:
Active

---

# Activity Categories

## DL-019

Decision:
The public athlete platform supports multiple activity categories.

Included:
- Strength
- Running
- Conditioning
- Mobility
- Fitness Testing
- Sport Practice

Rationale:
Multi-activity support is part of the public athlete product.

Status:
Active

---

# Records & Goals

## DL-020

Decision:
Goals are activity-specific where appropriate.

Rationale:
Strength, running and other categories require different evidence and progression models.

Status:
Active

---

## DL-021

Decision:
Running recommendations must not reuse strength formulas.

Rationale:
Running and strength progression are treated as separate coaching domains.

Status:
Active

---

# Youth Athletes

## DL-022

Decision:
Youth athletes require dedicated safeguards.

Rationale:
Youth requirements affect goals, bodyweight, recommendations, privacy and onboarding.

Status:
Active

---

## DL-023

Decision:
Youth Athlete Experience is the first major post-public-release expansion.

Rationale:
Youth support extends the athlete platform before coaching functionality.

Status:
Active

---

# Coaching Platform

## DL-024

Decision:
Coaching functionality is deferred until after athlete-platform maturity.

Rationale:
The athlete platform must be complete and validated before introducing coach workflows.

Status:
Active

---

## DL-025

Decision:
Coach architecture foundations may exist before coach activation.

Rationale:
Future expansion should be enabled without requiring major rework.

Status:
Active

---

# Commercial Model

## DL-026

Decision:
Free and Premium Athlete tiers exist at public release.

Rationale:
Commercial foundations are required before broad public launch.

Status:
Active

---

## DL-027

Decision:
Coach commercial offerings are deferred.

Rationale:
The athlete platform is the initial commercial focus.

Status:
Active

---

# Governance

## DL-028

Decision:
Development follows the shared Development Playbook.

Rationale:
The project adopts audit-first development, bounded implementation packages and separated validation layers.

Status:
Active

Source:
Governance realignment. 

---

## DL-029

Decision:
Credit tracking is maintained separately from the roadmap.

Rationale:
Usage baselines and attribution form part of project governance rather than product planning.

Status:
Active

---

## DL-030

Decision:
Current Coach App tracking baseline is 538.

Rationale:
All usage between 179 and 538 was attributed to other projects.
Governance and roadmap realignment work was completed in Microsoft 365 Copilot.

Status:
Active

---

## DL-031
Decision:
V0.3.5 is recorded as ready for V0.3.6 checkpoint progression only after minor hosted and authenticated-browser remediation or explicit risk acceptance.

Rationale:
The full automated suite, lint and production build pass. Local public/auth-entry browser review passed route protection and basic responsive/accessibility checks. Hosted authentication/RLS replay and complete authenticated desktop/tablet/mobile workflow validation remain outstanding.

Evidence:
- 259 automated tests pass across 11 test files.
- Lint passes.
- Production build passes.
- Desktop 1280px, tablet 768px and mobile 390px public/auth-entry views showed no document-level horizontal overflow.
- Direct unauthenticated access to `/workouts` redirected to `/login`.
- Full evidence is recorded in `docs/v0.3.5-validation-report.md`.

Status:
Active

---

## DL-032

Decision:
Historical performances and personal records remain browser-local, account-scoped records with separate neutral domain types.

Rationale:
Historical achievements may have partial date precision and confidence metadata that do not belong in the existing exact-date workout-session model. A separate local-first domain preserves existing session behavior and keeps later Supabase migration as an explicit future decision.

Status:
Active


## DL-033

## Decision: Dashboard Information Hierarchy and Advanced Dashboard Strategy

**Status:** Approved Direction for Future UX Work

### Context

A review of the mobile dashboard identified that the platform is becoming increasingly feature-rich, with goals, bodyweight management, training history, recommendations, projections, and coaching analysis all competing for space on the same screen.

The long-term product vision remains:

- Mobile-first experience.
- Strong browser support.
- Coaching-first guidance.
- Progressive disclosure of evidence and analysis.
- Consistent experience across devices.

A question was raised whether browser users should receive a different dashboard containing more information than mobile users.

### Decision

The application will continue to use a **single universal dashboard architecture** across mobile and browser experiences.

The project will **not** pursue separate mobile and desktop dashboards.

Instead, future dashboard enhancements will follow a **progressive disclosure model** supported by an optional user-controlled dashboard detail setting.

Potential future approaches may include:

- Dashboard View: Standard / Detailed
- Dashboard Density: Compact / Standard / Detailed
- Advanced Coaching Insights: On / Off

The exact implementation remains to be determined in a future UX milestone.

### Rationale

Maintaining separate dashboards would:

- Increase development complexity.
- Increase testing requirements.
- Create inconsistency between devices.
- Introduce additional maintenance burden.
- Risk fragmenting the user experience.

A single dashboard architecture provides:

- Consistent navigation and expectations across devices.
- Reduced development and testing effort.
- Simpler maintenance.
- Better alignment with a mobile-first philosophy.

The difference between dashboard modes should be the amount of information surfaced, not the underlying functionality available.

### Dashboard Philosophy

The default dashboard should remain:

- Action-oriented.
- Mobile-friendly.
- Easy to scan.
- Focused on immediate next steps.
- Suitable for most users.

The default dashboard should primarily answer:

1. What should I do next?
2. How am I progressing?
3. What has changed recently?
4. Is there anything I need to know?

Detailed analysis should remain available through drill-down views and dedicated screens.

### Future Advanced Dashboard Mode

A future optional advanced mode may surface additional information directly on the dashboard, such as:

- Goal projections.
- Trend summaries.
- Confidence indicators.
- Consistency metrics.
- Coaching rationale.
- Progress analysis.
- Supporting evidence and calculations.

This mode is intended for users who actively want additional detail, such as coaches, analysts, and highly engaged athletes.

### Implementation Priority

This decision does not create an immediate implementation requirement.

Current UX priority remains:

1. Improve dashboard information hierarchy.
2. Reduce unnecessary scrolling.
3. Remove redundant headings and explanatory text.
4. Increase use of progressive disclosure.
5. Simplify empty-state experiences.

Only after the core dashboard experience is refined should an optional advanced dashboard mode be considered.

### Outcome

The Coach App will retain a single universal dashboard design, optimised for mobile-first use while supporting browser users. Future enhancement work may provide optional advanced dashboard views that surface additional coaching analysis without creating separate platform-specific dashboard experiences.


