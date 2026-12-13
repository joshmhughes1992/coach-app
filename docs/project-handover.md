# Coach App Project Handover

## Purpose

This document provides sufficient information for a future development session, developer or AI assistant to understand the current state of the Coach App project and safely continue work.

The roadmap owns future work.

The decision log owns approved product decisions.

This handover owns current project state.

---

# Project Summary

Project Name:
Coach App (working name)

Product Type:
Mobile-first multi-activity athlete platform with full browser capability.

Primary Users:
Athletes

Future User Groups:
- Youth athletes
- Coaches
- Coaching organisations

---

# Vision

Coach App is intended to become a multi-activity athlete platform supporting:

- Strength training
- Running
- Conditioning
- Mobility
- Fitness testing
- Sport practice

The athlete experience remains the primary product.

The platform is designed mobile-first for day-to-day athlete use while retaining full browser capability for planning, review, administration and future coaching workflows.

Coach functionality is a later expansion rather than a launch requirement.

Source:
Governance realignment decisions and roadmap redesign. 

---

# Technology Stack

Frontend:
- React
- TypeScript
- Vite

Authentication:
- Supabase Authentication

Current Data Storage:
- Browser-local storage for most training data
- Supabase profiles table for onboarding completion

Current Security Model:
- Supabase Auth
- Profile ownership via user_id
- Account isolation

Source:
Current repository documentation. 

---

# Current Authentication State

Implemented:

- Supabase authentication
- Profile persistence
- Profile completion routing
- Dashboard routing
- Onboarding routing
- Session persistence

Current Behaviour:

Authenticated users with profiles:
→ Dashboard

Authenticated users without profiles:
→ Onboarding

Source:
Current implementation documentation. 

---

# Current Storage State

Authoritative Today:

Profiles:
- Supabase

Most Training Data:
- Browser local storage

Important Constraint:

Do not migrate browser-local training data to Supabase without an explicitly approved migration task.

Source:
Repository instructions and README. 

---

# Governance State

 - Completed:

✅ Governance audit
✅ Roadmap redesign
✅ Document ownership model established
✅ Decision Log structure established
✅ Release Checklist structure established
✅ Credit Tracking structure established
✅ Release Checklist draft
✅ Credit Tracking structure
✅ Review repository instructions against playbook

Source:
Governance review work. 

---

# Roadmap State

Current roadmap structure:

V0.x
= Development and internal validation

V1.0.0
= Trusted Closed Alpha

V2.0.0
= Public Athlete Platform

V3.0.0
= Youth Athlete Experience

V4.0.0
= Coaching Platform Foundation

V5.0.0
= Commercial Foundation

V6.0.0
= Multi-Coach Ecosystem

Status:
Approved governance structure.

Source:
Roadmap redesign. 

---

# Known Documentation Structure

Current target structure:

docs/
├── roadmap.md
├── decision-log.md
├── project-handover.md
├── release-checklist.md
└── credit-tracking.md

Purpose:
Align repository with Development Playbook governance.

Source:
Documentation ownership model. 

---

# Credit Tracking

Current Baseline:
538

Previous Baseline:
179

Attributable Coach App Usage Since Previous Baseline:
0

Reason:
All usage between 179 and 538 was attributed to other projects.
Governance and roadmap redesign work was completed in Microsoft 365 Copilot.

Status:
Active baseline

See:
credit-tracking.md

Source:
User-confirmed baseline update. 

---

# Known Deferrals

Deferred Until Later Milestones:

- Coach-athlete assignments
- Coach programming
- Coaching operations
- Commercial expansion
- Multi-coach ecosystem

These foundations may exist architecturally before activation.

Status:
Deferred by roadmap.

---

# Known Risks

### Storage Migration Risk

Training data remains primarily browser-local.
Future migration to cloud ownership requires separate planning.

### Governance Drift Risk

Legacy roadmap and governance structures may still exist within repository files.

---

## Next Recommended Action

Priority 1:
Validate hosted Supabase configuration, profiles table ownership rules and RLS policies.

Priority 2:
Update roadmap and governance documentation to reflect completed validation evidence.

Priority 3:
Review whether V0.1.0 Foundation and V0.2.0 Authentication satisfy milestone completion criteria.

Current Validation Evidence:
✅ 239 automated tests passing
✅ Authentication validation passing
✅ Profile-routing validation passing
✅ Lint passing
✅ Production build passing
✅ Clean worktree after validation

After completion:
Review readiness for formal V0.1.0 and V0.2.0 milestone closure before beginning V0.3.0 Core Training MVP.

## Current Validation State

Latest Validation:
- npm test passed
- 239 tests passed
- 9 test files passed
- npm run lint passed
- npm run build passed
- Worktree remained clean after validation

V0.3.5 Validation (2026-12-13):
- npm test passed: 259 tests across 11 test files
- npm run lint passed
- npm run build passed
- Desktop, tablet and mobile route rendering showed no document-level horizontal overflow
- Unauthenticated protected-route behavior redirected `/workouts` to `/login`
- Hosted authentication/RLS replay and real authenticated browser workflow replay remain outstanding
- See `docs/v0.3.5-validation-report.md`

Status:
Evidence recorded. Hosted Supabase verification remains outstanding.

V0.4.0 Historical Performance & Records (2026-12-13):
- Historical performance foundation, entry, date precision, confidence/evidence and personal records are implemented.
- The dedicated `/historical-performance` route is protected and browser-local.
- Historical performances and personal records are account-scoped and included in privacy export/delete workflows.
- Dashboard and member navigation include historical-performance access.
- Full validation: 275 tests pass, lint passes and production build passes.

---

# Recovery Checklist

When returning to the project:

1. Read roadmap.md
2. Read decision-log.md
3. Read project-handover.md
4. Read credit-tracking.md
5. Read .github/copilot-instructions.md
6. Review current roadmap milestone
7. Confirm active baseline
8. Conduct read-only audit before implementation

Source:
Development Playbook workflow. 【1-753b52】

