# F-02: Provisioned-account sign-in

## User outcome

People with an account provisioned by ScamShield LK can sign in with email and password. Public tools and learning content remain usable without an account.

## Scope and exclusions

- Email/password sign-in and sign-out for provisioned accounts, plus an authenticated self-service account deletion action.
- No self-service account creation, passwordless email links, social providers, or password recovery flow in this slice.
- Do not collect banking credentials, OTPs, PINs, or payment information.

## Implementation

- Supabase Auth uses `@supabase/ssr` browser/server clients and a Next.js 16 `proxy.ts` to refresh cookie sessions.
- The Server Action validates email/password fields, calls `signInWithPassword`, and returns generic failures that do not disclose whether an account exists.
- Session cookies are managed by the supported Supabase SSR client. The service-role key is not used by this integration.
- A temporary Supabase refresh/claims failure does not take public pages offline; every protected FastAPI route independently verifies its bearer token and applies feature-specific authorization.
- The header displays sign-in or sign-out based on the Supabase client session.
- `/account` lets an authenticated user permanently delete their own Auth account after typing the displayed account email. FastAPI derives the target user ID only from a verified bearer token, calls the Supabase Admin delete endpoint server-side, and rate-limits the action. Supabase's `ON DELETE CASCADE` removes account-owned Academy progress. The frontend then clears the local session. No account enumeration or arbitrary user ID is accepted.
- Without `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, the sign-in form is visibly unavailable and disabled.
- FastAPI validates Supabase access tokens at `GET /api/v1/auth/session`: asymmetric keys use cached project JWKS with issuer, audience, expiry, subject, and role checks; legacy HS256 uses the Auth `/user` endpoint rather than a shared JWT secret. HS256 checks use the shared fixed-window limiter when Supabase is configured.

## Remaining integration requirements

- Configure the Supabase project URL and publishable key in local/deployment environment settings.
- Any protected API operation must use the FastAPI `require_supabase_user` dependency and add feature-specific role/ownership checks and RLS. The session endpoint itself returns no protected records.
- Account deletion requires the Supabase service-role key in the API environment. Auth deletion invalidates refresh sessions; access JWTs already issued may remain valid until their expiry, as documented by Supabase. Review the access-token lifetime and enforce live-session checks for any future sensitive user-data route.
- Account deletion depends on user-owned tables referencing `auth.users(id)` with `ON DELETE CASCADE`. Before adding user-owned Storage objects, add a reviewed deletion operation for those objects; Supabase Auth deletion fails while the user owns Storage objects.
- Add role-based access and RLS alongside each user-owned or moderator-only data feature; a visible header state is never authorization.
- Security review and verification are still required before using this integration for real accounts.
