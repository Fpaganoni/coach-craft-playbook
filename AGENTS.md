## Architecture
- Access is an email allowlist (`allowed_users`); RLS uses `is_allowed()`/`is_admin()` matching the JWT email, and `_authenticated/route.tsx` signs out non-listed users. Why: invite-only app, roles managed by admins without touching auth.
- Database & Auth run on a standalone Supabase project; production hosting targets Vercel via TanStack Start + Nitro.
