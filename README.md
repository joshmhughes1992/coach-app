# Strength Coach

Strength Coach is a React, TypeScript, and Vite application for strength planning and coaching.

## Supabase Authentication

The browser uses the Supabase publishable key only. Never put a Supabase secret key in a `VITE_` variable or browser code.

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for your Supabase project.
3. In Supabase Auth, enable Email/Password, email links, and Google as a provider.
4. Add `http://localhost:5173/auth/callback` and your deployed `/auth/callback` URL to the Supabase redirect URL allowlist.

Sessions persist through Supabase Auth. The existing `profiles` table determines whether an authenticated user has completed onboarding: a row keyed by `user_id` routes to the dashboard, and no row routes to onboarding. Completing onboarding upserts only `user_id` and `display_name`; `created_at` is left to its database default. No other tables are used for profile completion.

The app still stores the rest of the onboarding and training details in browser local storage. This change only makes the `profiles` row authoritative for onboarding completion; it does not sync training details between browsers.

## Profile Persistence Verification

1. In VS Code, open **Terminal → New Terminal**, run `npm run dev`, and open the local URL printed by Vite.
2. Sign in with a new Google account and complete all onboarding steps.
3. In Supabase, open **Project → Table Editor → profiles**. Confirm there is one row with `user_id` equal to the signed-in user's Auth ID, the entered `display_name`, and a `created_at` value.
4. Sign out and sign back in. The profile check should finish with onboarding skipped. Refresh the dashboard; the session should remain signed in.
5. Sign in with a second account and complete onboarding. Confirm a second row with a different `user_id` is present and the first row is unchanged.
6. To review row-level security, open **Table Editor → profiles → RLS Policies** (or **Authentication → Policies**), and confirm policies allow authenticated users to select, insert, and update rows only when `user_id = auth.uid()`. Test both accounts through the app; do not rely on the privileged Table Editor view to test row isolation.
7. With the browser offline, attempt the profile check or onboarding save. The app should show a friendly error instead of crashing. Restore the connection and use **Try again** if the profile check failed.

Run the automated checks with:

```sh
npm test -- src/lib/profileService.test.ts src/pages/authFlows.test.tsx
npm run lint
npm run build
```

## Development

```sh
npm install
npm run dev
npm test
npm run lint
npm run build
```
