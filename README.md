# Relatify CRM

Relatify is a multi-tenant CRM for small and medium sales teams.

## Current Scope
MVP phases are implemented:
- Phase 0: Foundation, auth, onboarding, i18n
- Phase 1: Leads
- Phase 2: Accounts & contacts
- Phase 3: Pipelines & deals
- Phase 4: Activities, notes, timeline
- Phase 5: Reporting & dashboard KPIs
- Phase 6: Settings, team, global search, notification center
- Phase 7: Integration/docs/build gates

## Tech Stack
- Next.js 15 (App Router), React 19, TypeScript strict
- Supabase (Auth, PostgreSQL, RLS)
- Tailwind CSS 4 + Radix UI + lucide-react
- Zustand, dnd-kit, Recharts, date-fns/date-fns-tz, sonner

## Key Capabilities
- Company-based tenant isolation via RLS
- Lead to account/contact/deal conversion flow
- Pipeline kanban with drag-and-drop stage changes
- Activity follow-up management + entity timeline
- Reports: pipeline by stage, owner performance, won/lost trend
- Company/team/profile/pipeline settings
- Global search (`Cmd/Ctrl + K`)
- In-app notifications
- 4-language i18n: `en`, `tr`, `de`, `es`

## Project Structure
- `app/`: routes and API handlers
- `components/`: UI/layout/CRM/settings components
- `queries/`: query/service layer
- `supabase/migrations/`: SQL migrations and RLS policies
- `lib/`: i18n and Supabase clients
- `types/`: domain and DB types

## Setup & Deployment
- Local setup: `SETUP.md`
- Deployment: `DEPLOYMENT.md`
- Architecture details: `ARCHITECTURE.md`

## Validation
- Phase 7 validation summary: `docs/PHASE7_VALIDATION.md`
