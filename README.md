# Strength Coach

Strength Coach is a React, TypeScript, and Vite application for strength planning and coaching.

## Supabase Authentication

The browser uses the Supabase publishable key only. Never put a Supabase secret key in a `VITE_` variable or browser code.

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for your Supabase project.
3. In Supabase Auth, enable Email/Password, email links, and Google as a provider.
4. Add `http://localhost:5173/auth/callback` and your deployed `/auth/callback` URL to the Supabase redirect URL allowlist.

Sessions persist through Supabase Auth. Onboarding and member routes require an authenticated user. New users are sent to onboarding after authentication; existing users with completed local profiles go to the dashboard.

## Development

```sh
npm install
npm run dev
npm test
npm run lint
npm run build
```
