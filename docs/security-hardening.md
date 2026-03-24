# Security Hardening

Last reviewed: 2026-03-23

This project now uses three layers for sensitive workspace actions:

1. Strict server-side logout through the official Supabase API.
2. Per-action reauthentication in the settings UI for identity, access, and destructive operations.
3. Database RPC guards that reject sensitive actions when the JWT session no longer exists in `auth.sessions`.

## Frontend protections

The settings flow now requires password confirmation for each sensitive action:

- profile identity changes
- avatar updates and removal
- workspace invitations
- invitation revocation
- workspace role changes
- member removal
- workspace deletion

This confirmation is enforced in the application layer before the action runs.

## Database protections

Sensitive RPCs now call `public.require_active_auth_session()`. That helper:

- reads `auth.uid()`
- reads `auth.jwt() ->> 'session_id'`
- checks that the session still exists in `auth.sessions`
- rejects the action if the session has already been revoked

This is important because Supabase logout revokes refresh tokens, but an already-issued access JWT remains valid until it expires. For high-risk actions, checking `auth.sessions` closes that gap.

Migration:

- [20260323_sensitive_session_guards.sql](/C:/Users/gidea/Downloads/crextio-dashboard/db/migrations/20260323_sensitive_session_guards.sql)

## Supabase Auth settings

These settings should be applied in the Supabase Dashboard for the production project.

Recommended baseline:

- JWT expiry: `300` seconds
- Time-box user sessions: enabled, `8 hours`
- Inactivity timeout: enabled, `15 minutes`
- Single session per user: enabled
- Refresh token rotation: enabled
- Secure password change: enabled
- Secure email change: enabled

Recommended for admin-grade workspaces:

- Enable MFA with TOTP
- Require MFA enrollment for admin and manager users through product policy

## Rollout checklist

1. Apply the new SQL migration.
2. Deploy the frontend with the settings reauthentication flow.
3. Update Supabase Auth settings in production.
4. Test these cases:
   - sign out with normal network access
   - revoke a session, then retry invite, role change, member removal, and workspace deletion
   - change profile fields and avatar with password confirmation
   - delete a workspace with password confirmation

## Limits

No web auth stack is literally "100% without gaps". The practical upper bound here is:

- short-lived access JWTs
- revoked refresh tokens on logout
- server-side session checks for high-risk RPCs
- explicit reauthentication for sensitive UI flows

That is the strongest posture this project can enforce without moving to an external policy engine or a custom auth service.
