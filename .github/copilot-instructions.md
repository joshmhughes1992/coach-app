# Coach App Copilot Instructions

## 1. Product and roadmap boundaries

- Use the generic Coach App working name until branding is decided.
- Treat the product as browser-first and use responsive shared layouts rather than separate desktop and mobile implementations.
- Use neutral multi-activity architecture and wording unless a feature is deliberately category-specific.
- Work only on the active roadmap item.
- Do not implement later roadmap phases early.
- Do not advance the roadmap automatically.
- Do not create filler IDs or fill intentional numbering gaps.
- Modify `src/data/roadmapData.ts` only when explicitly requested.
- Map roadmap requirements by existing internal title and semantic meaning rather than forcing external workbook IDs onto unrelated entries.
- Preserve existing behaviour unless the requested change explicitly replaces it.
- Prefer honest empty states over fabricated data.
- Keep "Start training" as the primary forward action.
- Preserve user-entered name capitalisation; do not silently lowercase or title-case names.
- Exclude social-network features unless explicitly added to scope.

## 2. Data, privacy, and terminology

- Prefer the terms Athlete, Goal, Activity, Session, and Training Profile.
- Preserve account isolation and email/account-keyed data boundaries.
- Respect youth mode, age, bodyweight, privacy, and coaching-mode restrictions.
- Do not weaken authentication, route guards, RLS, or privacy controls.
- Do not expose secrets or raw unsafe service errors.
- Do not change storage formats, Supabase schema, RLS, or environment behavior without explicit scope.
- Do not migrate browser-local data to Supabase without an explicit migration task.
- Do not invent sessions, metrics, readiness, recommendations, goals, or production data.
- Preserve account isolation and existing error recovery behavior.
- Do not expose private or cross-account data.

## 3. Smallest-safe-change engineering

- Prefer the smallest safe change that satisfies the requested acceptance criteria.
- Reuse existing components, helpers, types, services, styles, and patterns before creating alternatives.
- Do not duplicate storage, routing, validation, or calculation logic.
- Do not refactor or edit unrelated code.
- Inspect only the requested files and symbols unless evidence requires a small, clearly necessary expansion.
- Identify the intended changed-file list before editing.
- Stop and report before an unexpected out-of-scope edit.
- Preserve uncommitted user work and other active-task changes.
- Do not overwrite existing user work.
- Do not install packages or start a development server unless explicitly requested.
- Do not commit, push, tag, reset, restore, clean, delete, or overwrite files unless explicitly requested.
- Check browser API compatibility across localhost, insecure LAN HTTP, and production HTTPS when relevant.

## 4. Validation requirements

- Read-only tasks do not require normal validation unless explicitly requested.
- Run focused relevant tests first.
- For logic or production-code changes, run proportionate validation:
  - relevant focused tests,
  - `npm test` when materially appropriate,
  - `npm run build`,
  - `npm run lint`,
  - `git diff --check`,
  - `git status --short`.
- Do not run the full suite automatically after every read-only or trivial text-only task.
- For responsive or interactive UI changes, identify required desktop, tablet, phone, keyboard, and live-browser checks.
- If checks fail, make only the smallest in-scope correction and rerun affected checks.
- Corrected intermediate failures are not final failures.
- Do not start the development server for automated validation.

## 5. Scope and reporting

- Do not perform broad repository reviews unless explicitly requested.
- Report the exact complete changed-file list.
- Report implemented behavior, focused and full validation results, build, lint, and diff-check status.
- Report unexpected defects separately from the requested change.
- Report remaining manual browser, mobile, Supabase, authentication, or live-service checks.
- Keep final reports concise.
- If requested work requires architecture, migration, schema, RLS, authentication, or storage changes beyond scope, stop and explain before implementing them.
