# Coach App

Mobile-first multi-activity athlete platform.

## Purpose

Coach App helps athletes:

- record activity
- review progress
- plan training
- manage goals
- maintain historical records
- analyse performance

Supported activity categories:

- Strength
- Running
- Conditioning
- Mobility
- Fitness Testing
- Sport Practice

The athlete experience is the primary product.

Future milestones introduce youth-athlete support and coach-facing capabilities.

---

## Technology Stack

Frontend:

- React
- TypeScript
- Vite

Authentication:

- Supabase Authentication

Storage:

- Supabase profiles table for onboarding completion
- Browser-local storage for onboarding and training data

---

## Authentication

The browser uses the Supabase publishable key only.

Never place Supabase secret keys in browser code.

Current onboarding authority:

- profiles table

Current behaviour:

Authenticated users with profiles:
→ Dashboard

Authenticated users without profiles:
→ Onboarding

Training data remains browser-local.

---

## Development

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

Run lint:

```bash
npm run lint
```

Build production bundle:

```bash
npm run build
```

---

## Validation

Current core validation:

```bash
npm test
npm run lint
npm run build
```

Profile persistence validation:

```bash
npm test -- src/lib/profileService.test.ts src/pages/authFlows.test.tsx
```

---

## Project Governance

Authoritative governance documents:

- docs/roadmap.md
- docs/decision-log.md
- docs/project-handover.md
- docs/release-checklist.md
- docs/credit-tracking.md

Repository rules:

- .github/copilot-instructions.md

Cross-project methodology:

- Development Playbook