# Relatify CRM Architecture

## Overview
Relatify is a multi-tenant CRM built on Next.js App Router + Supabase. The system enforces strict company isolation via `company_id` and RLS on all business tables.

## High-Level Flow
1. User authenticates with Supabase Auth.
2. Middleware validates session and route permissions.
3. Dashboard layout resolves current user profile + current company membership.
4. UI pages call internal API routes under `app/api/*`.
5. API routes delegate all DB access to query modules in `queries/*`.
6. Query modules execute tenant-scoped Supabase operations.

## Folder Structure
- `app/`: App Router pages and API routes.
- `app/(dashboard)/*`: Authenticated product UI.
- `app/api/*`: Server endpoints used by UI.
- `components/ui/*`: Base reusable UI primitives.
- `components/crm/*`: CRM-specific reusable components.
- `components/layout/*`: Sidebar/header/search/notification shell.
- `components/settings/*`: Settings section components.
- `queries/*`: Data-access/service layer.
- `types/*`: Domain and DB types.
- `lib/supabase/*`: Server/client/middleware Supabase factories.
- `lib/i18n/*`: Dictionary store and locale utilities.
- `supabase/migrations/*`: SQL schema/RLS/function migrations.

## Multi-Tenant Model
Core tenancy entities:
- `companies`
- `profiles`
- `company_members`

Each CRM table includes `company_id` and has RLS enabled. Access is limited to members of that company.

## Security Model
- RLS enabled on all CRM + settings tables.
- Membership checks centralized with `public.is_company_member` and `public.is_company_admin` helper functions.
- Admin-only operations are guarded at both API layer and RLS layer.
- Company creation/onboarding uses `create_company_with_admin` RPC to avoid policy race conditions.

## Query Layer Contract
Rules:
- UI components do not directly query Supabase tables.
- API routes are thin controllers.
- Business logic and tenant scoping live in `queries/*` modules.

Core modules:
- `queries/crm/leads.ts`
- `queries/crm/accounts.ts`
- `queries/crm/contacts.ts`
- `queries/crm/deals.ts`
- `queries/crm/pipelines.ts`
- `queries/crm/activities.ts`
- `queries/crm/notes.ts`
- `queries/crm/activity_logs.ts`
- `queries/crm/reports.ts`
- `queries/settings.ts`
- `queries/company_members.ts`
- `queries/search.ts`
- `queries/notifications.ts`

## Data & Reporting
- Pagination is used across list queries.
- Reporting uses aggregate queries and bounded date ranges.
- Multi-currency analytics are grouped by currency (no FX conversion).

## i18n
- Locales: `en`, `tr`, `de`, `es`.
- All visible UI text must map to dictionary keys.
- Zustand persists selected locale client-side.

## Phase 6-7 Additions
- Settings domains: company/team/profile/pipelines.
- Team invitations + in-app notifications model.
- Global search (`Cmd+K` / `Ctrl+K`) over lead/account/contact/deal entities.
- Error/loading boundaries and mobile shell improvements.

## Request Lifecycle Example (Lead List)
1. `app/(dashboard)/leads/page.tsx` fetches `/api/leads`.
2. `app/api/leads/route.ts` resolves user + company.
3. `queries/crm/leads.ts#getLeads` executes filtered paginated query.
4. API returns paginated payload + owner metadata.
5. UI renders loading/error/empty/data states.

## Request Lifecycle Example (Settings Team Invite)
1. `app/(dashboard)/settings/team/page.tsx` POSTs invite.
2. `app/api/settings/team/route.ts` checks admin role.
3. `queries/company_members.ts#createTeamInvitation` persists invite.
4. `queries/notifications.ts#createNotification` creates in-app notifications.
5. Notification center fetches unread entries via `/api/notifications`.
