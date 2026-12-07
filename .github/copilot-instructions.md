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

## 6. Model and AI-credit control

- Default to MAI Code 2 Flash for repository work unless the user explicitly selects or authorizes another model.
- Keep focused tests, full tests, build, lint, diff checks, repository inspection, and other validation tasks on MAI Code 2 Flash where model selection is available.
- Do not delegate subtasks to another model solely for test execution, file inspection, searching, summarization, or routine validation.
- Do not switch to or delegate to GPT-6 Luna, Fusion, or another higher-cost model unless:
  1. MAI Code 2 Flash cannot complete the required task,
  2. the different model is necessary rather than merely preferred, and
  3. the user explicitly authorizes that model use.
- If the system or product automatically delegates or routes any subtask to another model despite these instructions:
  - do not conceal it,
  - report the model name,
  - report the delegated purpose,
  - report whether files were edited or commands were run,
  - distinguish the delegated model usage from the main Agent model.
- Before a potentially higher-cost delegation, pause and request user approval whenever the interface permits.
- Prefer focused repository inspection and targeted validation over repeated broad scans or duplicate test runs.
- Reuse already gathered repository context within the same task.
- Do not rerun an unchanged passing command unless new edits could affect its result.
- Do not rerun full validation after a test-only explanation or documentation response that made no files changes.
- Credit efficiency must never override correctness, security, privacy, required testing, or repository instructions.
- If a delegated task is assigned to a model other than MAI Code 2 Flash and explicit authorization has not been given, pause before approving or executing the delegated task when the interface allows. Explain the proposed model, purpose, and likely validation scope so the user can choose whether to continue.