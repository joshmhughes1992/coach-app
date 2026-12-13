# Coach App Release Checklist

## Purpose

This document defines the validation, review and approval criteria required before milestone completion, release approval, tagging and public deployment.

The roadmap owns future work.

The release checklist owns release readiness.

---

# Validation Philosophy

Coach App uses two validation layers:

1. Technical Validation
2. Operational Validation

Technical Validation confirms that the implementation works.

Operational Validation confirms that the implementation is suitable for real-world use.

Source:
Development Playbook. 

---

# Technical Validation

Complete where relevant:

## Focused Tests

- Relevant feature tests pass.
- Relevant regression tests pass.

## Full Validation

- Relevant full suite passes.
- No unexpected failures remain.

## Build

- Production build succeeds.

## Lint

- Linting succeeds.
- No new critical warnings introduced.

## Diff Check

- git diff --check passes.

## Replay

Where relevant:

- Local environment replay succeeds.
- Database replay succeeds.
- Migration replay succeeds.

## Ownership & Security Validation

Where relevant:

- Account isolation preserved.
- Ownership rules preserved.
- Authentication still functions.
- Route guards remain effective.

---

# Operational Validation

## Workflow Review

Confirm the workflow remains practical for normal athlete use.

## Manual Browser Review

Confirm the feature behaves correctly in a browser.

## Responsive Review

Review:

- Desktop
- Tablet
- Mobile

## Accessibility Review

Review:

- Keyboard navigation
- Visible focus indicators
- Screen-reader compatibility where relevant
- No critical accessibility regressions

## UX Review

Confirm:

- Information hierarchy remains clear.
- No duplicate status information exists.
- No unnecessary workflow friction exists.

## Product Suitability

Confirm the feature delivers the intended roadmap objective.

---

# Security & Privacy Review

## Authentication

Confirm authentication continues to work correctly.

## Account Isolation

Confirm users cannot access data belonging to another account.

## Privacy Review

Confirm private information remains protected.

## Youth Review

Where relevant:

- Youth safeguards remain effective.
- Youth restrictions remain enforced.

---

# Documentation Review

Before milestone completion:

## Roadmap

Confirm future work remains represented in the roadmap.

## Decision Log

Record approved product or architecture decisions.

## Handover

Update project status if required.

## Credit Tracking

Update project baselines where relevant.

---

# Git Checkpoint Review

Before creating a commit:

## Changed Files

Review final changed-file inventory.

## Validation Complete

Confirm required validation succeeded.

## Commit Message

Confirm commit message is appropriate.

## Worktree

Review git status before commit.

---

# Tag Review

Tags are optional and milestone-specific.

Before creating a tag:

- Validation complete.
- Relevant commits pushed.
- Worktree clean.
- Milestone complete.

Do not tag partial milestones.

---

# Milestone Completion Criteria

A roadmap milestone is complete when:

- Approved scope is complete.
- Validation has succeeded.
- Operational review has succeeded.
- Security requirements remain satisfied.
- Documentation is updated.
- The milestone outcome has been achieved.

## V0.3.5 Validation Record

Date: 2026-12-13

- Technical validation: full test suite, lint and production build pass.
- Local browser route protection: pass.
- Desktop, tablet and mobile public/auth-entry overflow review: pass.
- Authenticated end-to-end browser replay: outstanding pending an approved hosted test account.
- Hosted authentication/RLS verification: outstanding.
- Accessibility keyboard and screen-reader review: partial; authenticated review remains outstanding.
- Risk and readiness evidence: `docs/v0.3.5-validation-report.md`.

## V0.4.7 Historical Validation Record

Date: 2026-12-13

- Technical validation: 275 automated tests pass across 14 test files.
- Lint: pass.
- Production build: pass.
- Diff whitespace check: pass.
- Account-scoped historical storage and personal-record derivation: pass.
- Exact, month-only and year-only date coverage: pass.
- Exact, estimated and verified confidence coverage: pass.
- Manual and derived record coverage: pass.
- Existing dashboard and privacy workflows: pass.
- Responsive browser replay and authenticated hosted replay remain outstanding from the broader checkpoint process.

## V0.5.1 Personal Alpha Launch completed.

Hosted deployment validated.
Authentication validated.
PWA validated.
Automated onboarding validation added.
Automated account-isolation validation added.
Hosted account-isolation replay passed.
Technical validation passed.

V0.5.2 Founder Daily Use now active.

# Trusted Closed Alpha Readiness

Applies to:
V1.0.0

Requirements:

- Authentication validated.
- Historical records validated.
- Planning validated.
- Goals validated.
- Multi-activity support validated.
- Analytics validated.
- No critical known defects.

Success Outcome:

Trusted external users can use the platform safely.

---

# Public Athlete Platform Readiness

Applies to:
V2.0.0

Requirements:

- Free Athlete Tier operational.
- Premium Athlete Tier operational.
- Multi-activity support operational.
- Historical records operational.
- Planning operational.
- Goals operational.
- Analytics operational.
- Privacy controls validated.
- Accessibility validated.
- Security validated.
- Billing validated.

Success Outcome:

Public users can successfully use the complete multi-activity athlete platform.

---

# Release Approval

Release may be approved when:

- Technical Validation complete.
- Operational Validation complete.
- Security Review complete.
- Documentation updated.
- Milestone outcome achieved.
- Remaining risks explicitly accepted.

Final approval remains a separate decision.