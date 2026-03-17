<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Crextio Dashboard

Painel operacional para social media com clientes, conteúdos, campanhas, tarefas, arquivos e configurações por workspace.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `pnpm install`
2. Copy `.env.example` to `.env.local`
3. Fill the Supabase variables if you want authenticated mode
4. Run the app:
   `pnpm run dev`

## Supabase setup

1. Copy `.env.example` to `.env.local`
2. Fill:
   `VITE_SUPABASE_URL`
   `VITE_SUPABASE_ANON_KEY`
   `SUPABASE_SERVICE_ROLE_KEY`
   `SUPABASE_PROJECT_ID`
3. Validate connection with service role:
   `pnpm run supabase:check`
4. Seed the current mock workspace into Supabase:
   `pnpm run supabase:push-mock`
5. In Supabase Auth, keep the Email provider enabled if you want to use the login screen in the app.

### Local smoke e2e

- `pnpm run test:e2e`
- The Playwright setup uses `.env.e2e`, which disables Supabase and bootstraps the app with the local mock workspace.
- This keeps the smoke test deterministic without depending on a shared auth account.

### Database files

- PostgreSQL / Supabase schema: `db/schema.sql`
- Previous SQLite reference schema: `db/schema.sqlite.sql`
- Auth trigger sync for `auth.users` -> `public.users`: `db/auth.sql`
- Authenticated browser policies: `db/policies.authenticated.sql`
- Previous temporary dev policies: `db/policies.development.sql`

### RLS note

The current schema scopes browser access by workspace membership and workspace role.
`viewer` remains read-only for workspace data, while workspace settings can be changed only by
`admin` and `manager`. If you need stricter production isolation, add entity ownership rules on top
of the current workspace-level permissions.
