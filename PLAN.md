│ Relatify CRM - Full MVP Implementation Plan             │
│                                                         │
│ Context                                                 │
│                                                         │
│ This is a greenfield CRM project starting from scratch. │
│  Only documentation exists (CRM_PRD.md, CRM_RULES.md).  │
│ The goal is to build a complete, production-ready CRM   │
│ for small/medium sales teams with strong multi-tenant   │
│ architecture, full i18n support (en, tr, de, es), and   │
│ strict adherence to architectural rules.                │
│                                                         │
│ Key Architectural Principles:                           │
│ - Multi-tenant with RLS (every table has company_id)    │
│ - Query layer architecture (all DB access via           │
│ queries/crm/*)                                          │
│ - 4-language i18n mandatory for all UI text             │
│ - Delivery checklist per feature: migration + types +   │
│ query + UI + i18n + build                               │
│                                                         │
│ User Decisions:                                         │
│ - Supabase: New hosted project                          │
│ - Auth: Detailed onboarding wizard (multi-step)         │
│ - Pipeline: Default pipeline auto-created               │
│ - Currency: Multi-currency support                      │
│ - File upload: No (initials/placeholders)               │
│ - Email: In-app notifications only                      │
│ - Timezone: UTC storage, user timezone display          │
│ - Strategy: Complete all phases sequentially            │
│                                                         │
│ ---                                                     │
│ Implementation Phases                                   │
│                                                         │
│ Phase 0: Foundation & Infrastructure ⚡                 │
│                                                         │
│ Goal: Establish technical foundation, authentication,   │
│ and multi-tenant architecture.                          │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Project Setup                                        │
│   - Initialize Next.js 15 with App Router, TypeScript   │
│ strict mode                                             │
│   - Install dependencies: Tailwind CSS 4, Radix UI,     │
│ Supabase, Zustand, dnd-kit, Recharts,                   │
│ date-fns/date-fns-tz, lucide-react, sonner              │
│   - Configure Tailwind, ESLint, TypeScript strict       │
│   - Create environment variables structure              │
│ 2. Supabase Configuration                               │
│   - Create hosted Supabase project                      │
│   - Configure email/password auth                       │
│   - Install Supabase CLI                                │
│   - Set up @supabase/ssr for App Router                 │
│ 3. Core Database Schema (Migration 001)                 │
│   - Tables: companies, profiles, company_members        │
│   - RLS policies: company membership checks             │
│   - Indexes: company_id, user_id combinations           │
│   - Trigger: Auto-create profile on user signup         │
│ 4. Authentication & Middleware                          │
│   - Supabase client utilities (server, client,          │
│ middleware)                                             │
│   - Middleware for route protection                     │
│   - Query layer: queries/auth.ts                        │
│       - getCurrentUser()                                │
│     - getUserCompanies()                                │
│     - getCurrentCompanyMember()                         │
│   - Types: types/auth.ts                                │
│ 5. i18n Foundation                                      │
│   - Directory: lib/i18n/                                │
│   - Dictionaries: en.json, tr.json, de.json, es.json    │
│   - useTranslation hook (Zustand)                       │
│   - getDictionary(locale) server utility                │
│   - Locale switcher component                           │
│   - Initial translations for auth flow                  │
│ 6. Onboarding Wizard                                    │
│   - Routes: /auth/login, /auth/signup, /auth/onboarding │
│   - Wizard steps:                                       │
│       - User info (full_name, timezone)                 │
│     - Company info (name, slug validation)              │
│     - Initial pipeline setup (auto-create default       │
│ pipeline)                                               │
│     - (Team invite skipped in MVP)                      │
│   - Query: queries/onboarding.ts                        │
│       - createCompany(data)                             │
│     - createDefaultPipeline(companyId) - creates Sales  │
│ Pipeline with standard stages                           │
│     - completeOnboarding(userId, companyId)             │
│ 7. Layout & Navigation                                  │
│   - app/layout.tsx, app/(dashboard)/layout.tsx          │
│   - Sidebar with nav links: Dashboard, Leads, Accounts, │
│  Contacts, Deals, Pipeline, Activities, Reports,        │
│ Settings                                                │
│   - User menu: profile, logout                          │
│   - Mobile responsive                                   │
│                                                         │
│ Deliverables:                                           │
│ - Working auth flow (signup → onboarding → dashboard)   │
│ - Multi-tenant isolation via RLS                        │
│ - i18n in 4 languages                                   │
│ - Navigation structure                                  │
│                                                         │
│ Verification:                                           │
│ - next build passes                                     │
│ - User can signup, complete onboarding, login           │
│ - Company created with default pipeline                 │
│ - RLS prevents cross-company access                     │
│ - All UI text uses i18n (test all 4 languages)          │
│                                                         │
│ ---                                                     │
│ Phase 1: Lead Management 📋                             │
│                                                         │
│ Goal: Complete Lead CRUD with conversion flow.          │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Database Schema (Migration 002)                      │
│   - Table: crm_leads (name, company_name, email, phone, │
│  source, status, owner_id, company_id)                  │
│   - RLS policies: company membership checks, admin-only │
│  DELETE                                                 │
│   - Indexes: company_id, owner_id, status, email        │
│ 2. Types & Query Layer                                  │
│   - Types: types/crm/leads.ts (Lead, LeadInsert,        │
│ LeadUpdate, LeadFilters, LeadSource, LeadStatus)        │
│   - Query: queries/crm/leads.ts                         │
│       - getLeads(companyId, filters, pagination)        │
│     - getLeadById(id, companyId)                        │
│     - createLead(data, companyId, userId)               │
│     - updateLead(id, data, companyId, userId)           │
│     - deleteLead(id, companyId)                         │
│     - searchLeads(companyId, query)                     │
│     - convertLead(leadId, companyId, userId) -          │
│ placeholder for Phase 2                                 │
│ 3. UI Components                                        │
│   - Route: app/(dashboard)/leads/page.tsx               │
│   - Components:                                         │
│       - LeadList (table with pagination)                │
│     - LeadFormModal (create/edit)                       │
│     - Filter/search controls                            │
│     - Empty, loading, error states                      │
│   - Detail page: app/(dashboard)/leads/[id]/page.tsx    │
│       - Lead header, info card                          │
│     - Convert button (disabled until Phase 2)           │
│     - Delete button (admin only)                        │
│ 4. i18n                                                 │
│   - Keys: leads.* (title, create, edit, delete, fields, │
│  source labels, status labels, empty state, search      │
│ placeholder)                                            │
│   - All 4 languages (en, tr, de, es)                    │
│                                                         │
│ Deliverables:                                           │
│ - Full Lead CRUD                                        │
│ - Pagination, filter, search                            │
│ - Empty/loading/error states                            │
│ - i18n complete                                         │
│                                                         │
│ Verification:                                           │
│ - Migration applied, RLS tested                         │
│ - Create/edit/delete lead works                         │
│ - Pagination works                                      │
│ - Filter by status/owner/source works                   │
│ - Search by name/email works                            │
│ - All text in 4 languages                               │
│ - next build passes                                     │
│                                                         │
│ ---                                                     │
│ Phase 2: Accounts & Contacts 🏢                         │
│                                                         │
│ Goal: Account and Contact management with Lead          │
│ conversion flow.                                        │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Database Schema (Migrations 003-004)                 │
│   - Migration 003: crm_accounts (name, domain,          │
│ industry, segment, country, owner_id, company_id)       │
│   - Migration 004: crm_contacts (full_name, email,      │
│ phone, title, account_id, is_primary, owner_id,         │
│ company_id)                                             │
│   - RLS policies: company membership checks             │
│   - Indexes: all foreign keys, email                    │
│   - Constraint: Unique (account_id, is_primary) where   │
│ is_primary = true                                       │
│ 2. Types & Query Layer                                  │
│   - Types: types/crm/accounts.ts, types/crm/contacts.ts │
│   - Queries:                                            │
│       - queries/crm/accounts.ts: getAccounts,           │
│ getAccountById, createAccount, updateAccount,           │
│ deleteAccount, getAccountWithContacts                   │
│     - queries/crm/contacts.ts: getContacts,             │
│ getContactsByAccount, getContactById, createContact,    │
│ updateContact, deleteContact, setPrimaryContact         │
│ 3. UI Components                                        │
│   - Routes: /accounts, /accounts/[id], /contacts,       │
│ /contacts/[id]                                          │
│   - Components:                                         │
│       - AccountList, AccountFormModal, AccountDetail    │
│     - ContactList, ContactFormModal, ContactDetail      │
│     - Account selector dropdown (for contact form)      │
│     - Empty/loading/error states                        │
│ 4. Lead Conversion Flow                                 │
│   - Migration 005: Add converted_at,                    │
│ converted_account_id, converted_contact_id,             │
│ converted_deal_id to crm_leads                          │
│   - Update queries/crm/leads.ts:                        │
│       - convertLead() - creates Account + Contact +     │
│ Deal (placeholder), updates lead status to 'converted'  │
│   - UI: Conversion modal with preview, redirect to new  │
│ account                                                 │
│ 5. i18n                                                 │
│   - Keys: accounts.*, contacts.*                        │
│   - All 4 languages                                     │
│                                                         │
│ Deliverables:                                           │
│ - Account/Contact CRUD                                  │
│ - Primary contact management                            │
│ - Lead conversion creates Account + Contact             │
│ - Account detail shows contacts                         │
│                                                         │
│ Verification:                                           │
│ - Migrations applied, RLS tested                        │
│ - Account/Contact CRUD works                            │
│ - Primary contact constraint enforced                   │
│ - Lead conversion creates linked entities               │
│ - All text in 4 languages                               │
│ - next build passes                                     │
│                                                         │
│ ---                                                     │
│ Phase 3: Pipeline & Deals 🎯                            │
│                                                         │
│ Goal: Multi-pipeline support with drag-drop stage       │
│ management and deal CRUD.                               │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Database Schema (Migrations 006-007)                 │
│   - Migration 006: crm_pipelines (name, is_default),    │
│ crm_pipeline_stages (name, position, type:              │
│ open/won/lost, pipeline_id)                             │
│       - Create default pipeline with stages:            │
│ Qualification, Proposal, Negotiation, Won, Lost         │
│   - Migration 007: crm_deals (title, account_id, value, │
│  currency, pipeline_id, stage_id, owner_id,             │
│ expected_close_date, probability, won_at, lost_at,      │
│ won_lost_reason)                                        │
│       - crm_deal_contacts (junction table: deal_id,     │
│ contact_id, is_primary)                                 │
│   - RLS policies: company membership checks             │
│   - Constraint: stage_id must belong to same company    │
│ and pipeline_id                                         │
│ 2. Types & Query Layer                                  │
│   - Types: types/crm/pipelines.ts, types/crm/deals.ts   │
│   - Queries:                                            │
│       - queries/crm/pipelines.ts: getPipelines,         │
│ getPipelineWithStages, createPipeline, updatePipeline,  │
│ createStage, updateStage, reorderStages                 │
│     - queries/crm/deals.ts: getDeals, getDealsByStage,  │
│ getDealsByPipeline, getDealById, createDeal,            │
│ updateDeal, deleteDeal, moveDealToStage, markDealWon,   │
│ markDealLost                                            │
│ 3. Pipeline Kanban UI                                   │
│   - Route: app/(dashboard)/pipeline/page.tsx            │
│   - Components:                                         │
│       - PipelineSelector (dropdown)                     │
│     - PipelineKanban (dnd-kit: sortable, droppable)     │
│     - StageColumn (stage name, deal count, total value) │
│     - DealCard (compact: title, value, account, owner)  │
│   - Features:                                           │
│       - Drag deal between stages                        │
│     - Optimistic UI                                     │
│     - Activity log on stage change (placeholder for     │
│ Phase 4)                                                │
│     - Filter by owner, date range                       │
│     - 60fps target                                      │
│ 4. Deal List & Detail UI                                │
│   - Routes: /deals, /deals/[id]                         │
│   - Components:                                         │
│       - DealList (table with pagination)                │
│     - DealFormModal (create/edit with account selector, │
│  currency dropdown, pipeline/stage selectors)           │
│     - DealDetail (header, info card, contacts section,  │
│ won/lost actions)                                       │
│     - WonLostModal (reason, date)                       │
│ 5. Multi-Currency Support                               │
│   - Currency dropdown in deal form: USD, EUR, GBP, TRY  │
│   - Display value with currency symbol                  │
│   - Pipeline aggregation: group by currency (no         │
│ conversion)                                             │
│ 6. i18n                                                 │
│   - Keys: pipelines.*, deals.*, currencies.*            │
│   - All 4 languages                                     │
│                                                         │
│ Deliverables:                                           │
│ - Pipeline/Stage CRUD                                   │
│ - Deal CRUD with multi-currency                         │
│ - Drag-drop Kanban view                                 │
│ - Won/Lost flow                                         │
│                                                         │
│ Verification:                                           │
│ - Migrations applied, default pipeline exists           │
│ - Deal CRUD works                                       │
│ - Drag-drop smooth (60fps)                              │
│ - Won/lost marks deal correctly                         │
│ - Terminal stages enforced (can't move out of won/lost) │
│ - Multi-currency display works                          │
│ - All text in 4 languages                               │
│ - next build passes                                     │
│                                                         │
│ ---                                                     │
│ Phase 4: Activities & Timeline 📅                       │
│                                                         │
│ Goal: Activity management with due dates and timeline   │
│ visualization.                                          │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Database Schema (Migrations 008-010)                 │
│   - Migration 008: crm_activities (type:                │
│ call/email/meeting/task/note, subject, description,     │
│ related_type, related_id, assigned_to, due_at,          │
│ completed_at)                                           │
│   - Migration 009: crm_notes (content, related_type,    │
│ related_id)                                             │
│   - Migration 010: crm_activity_logs (event_type,       │
│ related_type, related_id, metadata jsonb, created_by)   │
│   - RLS policies: company membership checks,            │
│ activity_logs is immutable (SELECT only)                │
│ 2. Types & Query Layer                                  │
│   - Types: types/crm/activities.ts, types/crm/notes.ts, │
│  types/crm/activity_logs.ts                             │
│   - Queries:                                            │
│       - queries/crm/activities.ts: getActivities,       │
│ getActivitiesByRelated, getMyActivities,                │
│ getOverdueActivities, createActivity, updateActivity,   │
│ completeActivity (creates activity log)                 │
│     - queries/crm/notes.ts: getNotesByRelated,          │
│ createNote (creates activity log), updateNote,          │
│ deleteNote                                              │
│     - queries/crm/activity_logs.ts:                     │
│ getActivityLogsByRelated, createActivityLog             │
│ 3. Activities UI                                        │
│   - Route: app/(dashboard)/activities/page.tsx          │
│   - Components:                                         │
│       - ActivityList (table with pagination)            │
│     - ActivityFormModal (create/edit with related       │
│ entity selector)                                        │
│     - Filter: type, assigned to, status                 │
│ (pending/completed), overdue                            │
│     - Overdue indicator (red badge)                     │
│     - Quick complete button                             │
│ 4. Timeline Component (Reusable)                        │
│   - Component: components/crm/Timeline.tsx              │
│   - Props: relatedType, relatedId                       │
│   - Display:                                            │
│       - Activity logs chronologically                   │
│     - Event type icons (lucide-react)                   │
│     - User initials                                     │
│     - Event description (i18n)                          │
│     - Notes section (inline create)                     │
│     - Activities section (upcoming, completed)          │
│   - Integrate into: Lead, Account, Contact, Deal detail │
│  pages                                                  │
│ 5. Activity Logging Integration                         │
│   - Update previous query functions to create activity  │
│ logs:                                                   │
│       - Lead converted → activity log                   │
│     - Deal stage changed → activity log                 │
│     - Deal won/lost → activity log                      │
│     - Activity completed → activity log                 │
│     - Note added → activity log                         │
│ 6. Dashboard Widget                                     │
│   - Route: app/(dashboard)/page.tsx (basic dashboard)   │
│   - Components:                                         │
│       - OverdueActivitiesWidget (count, top 5 overdue)  │
│     - Link to activities page filtered by overdue       │
│ 7. i18n                                                 │
│   - Keys: activities.*, notes.*, timeline.*,            │
│ activityLogs.eventTypes.*                               │
│   - All 4 languages                                     │
│                                                         │
│ Deliverables:                                           │
│ - Activity/Note CRUD                                    │
│ - Timeline component on all entities                    │
│ - Overdue tracking                                      │
│ - Activity logging for critical events                  │
│ - Dashboard with overdue widget                         │
│                                                         │
│ Verification:                                           │
│ - Migrations applied, RLS tested                        │
│ - Activity CRUD works                                   │
│ - Activity completion creates log                       │
│ - Timeline shows chronological events                   │
│ - Overdue activities highlighted                        │
│ - Dashboard shows overdue count                         │
│ - All entity detail pages show timeline                 │
│ - All text in 4 languages                               │
│ - next build passes                                     │
│                                                         │
│ ---                                                     │
│ Phase 5: Reporting & Analytics 📊                       │
│                                                         │
│ Goal: MVP reporting dashboard with key metrics.         │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Report Query Layer                                   │
│   - Query: queries/crm/reports.ts                       │
│       - getPipelineValueByStage(pipelineId, companyId)  │
│ - returns stage breakdown with value, count, currency   │
│     - getOwnerPerformance(companyId, dateRange) -       │
│ returns owner stats (won, lost, win rate, avg days to   │
│ close)                                                  │
│     - getWonLostTrend(companyId, dateRange, groupBy) -  │
│ returns trend (won/lost count and value by week/month)  │
│     - getLeadConversionRate(companyId, dateRange) -     │
│ returns conversion metrics                              │
│     - getDealsByExpectedClose(companyId, dateRange) -   │
│ upcoming closing deals                                  │
│ 2. Reports Page                                         │
│   - Route: app/(dashboard)/reports/page.tsx             │
│   - Components:                                         │
│       - ReportsDashboard (grid layout)                  │
│     - Date range selector (last 7/30/90 days, custom)   │
│     - Pipeline selector (if multiple)                   │
│     - Charts:                                           │
│           - PipelineStageChart (Recharts BarChart -     │
│ stage breakdown)                                        │
│       - OwnerPerformanceTable (sortable table)          │
│       - WonLostTrendChart (Recharts LineChart/AreaChart │
│  - trend over time)                                     │
│ 3. Dashboard KPI Cards                                  │
│   - Update app/(dashboard)/page.tsx                     │
│   - KPIs:                                               │
│       - Total pipeline value (open deals)               │
│     - Deals closing this month                          │
│     - Overdue activities count                          │
│     - Lead conversion rate (last 30 days)               │
│     - Win rate (last 30 days)                           │
│   - Display: Card grid with icons, numbers, "as of"     │
│ timestamp                                               │
│ 4. i18n                                                 │
│   - Keys: reports.*, dashboard.kpis.*                   │
│   - All 4 languages                                     │
│                                                         │
│ Deliverables:                                           │
│ - Pipeline by stage report                              │
│ - Owner performance report                              │
│ - Won/lost trend chart                                  │
│ - Dashboard KPIs                                        │
│ - Date range filtering                                  │
│                                                         │
│ Verification:                                           │
│ - Report queries return correct aggregations            │
│ - Charts display correctly (Recharts)                   │
│ - Date range filtering works                            │
│ - Multi-currency values grouped (no conversion)         │
│ - Dashboard KPIs show real-time data with timestamp     │
│ - All text in 4 languages                               │
│ - next build passes                                     │
│                                                         │
│ ---                                                     │
│ Phase 6: Settings & Polish ⚙️                            │
│                                                         │
│ Goal: Company settings, team management, and UI polish. │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. Company Settings                                     │
│   - Route: app/(dashboard)/settings/company/page.tsx    │
│   - Fields: company name, slug, default currency,       │
│ timezone                                                │
│   - Admin only                                          │
│ 2. Team Management                                      │
│   - Route: app/(dashboard)/settings/team/page.tsx       │
│   - Features:                                           │
│       - List members (name, email, role)                │
│     - Invite member (email, role) - creates in-app      │
│ notification (no email)                                 │
│     - Change role (admin only)                          │
│     - Remove member (admin only)                        │
│   - Query: queries/company_members.ts                   │
│ 3. User Profile Settings                                │
│   - Route: app/(dashboard)/settings/profile/page.tsx    │
│   - Fields: full name, avatar initials                  │
│ (auto-generated), timezone, locale                      │
│ 4. Pipeline Management Settings                         │
│   - Route: app/(dashboard)/settings/pipelines/page.tsx  │
│   - Features:                                           │
│       - List pipelines                                  │
│     - Create/edit pipeline                              │
│     - Set default pipeline                              │
│     - Manage stages (create, rename, reorder, delete)   │
│     - Block delete if pipeline/stage has deals          │
│ 5. Global Search                                        │
│   - Component: GlobalSearch (Radix Dialog, Cmd+K /      │
│ Ctrl+K)                                                 │
│   - Search: Leads, Accounts, Contacts, Deals by         │
│ name/email                                              │
│   - Query: queries/search.ts - globalSearch(companyId,  │
│ query, limit)                                           │
│ 6. Error Boundaries & Loading States                    │
│   - Global error boundary                               │
│   - Suspense boundaries on routes                       │
│   - Loading skeletons for lists                         │
│   - Empty states for all entities                       │
│   - Error states with retry                             │
│ 7. Toast Notifications                                  │
│   - Success toasts for CRUD                             │
│   - Error toasts for failures                           │
│   - In-app notification center (header icon, unread     │
│ count)                                                  │
│ 8. Responsive Design                                    │
│   - Test all pages on mobile                            │
│   - Tables → cards on mobile                            │
│   - Modals → full screen on mobile                      │
│   - Navigation → hamburger menu                         │
│ 9. i18n                                                 │
│   - Keys: settings.*, team.*, profile.*, search.*       │
│   - All 4 languages                                     │
│                                                         │
│ Deliverables:                                           │
│ - Company/team/profile settings                         │
│ - Pipeline management                                   │
│ - Global search                                         │
│ - Error/loading/empty states                            │
│ - Mobile responsive                                     │
│                                                         │
│ Verification:                                           │
│ - Settings save correctly                               │
│ - Team invite creates in-app notification               │
│ - Pipeline management CRUD works                        │
│ - Global search returns results                         │
│ - Error boundaries catch errors                         │
│ - Mobile responsive on key pages                        │
│ - All text in 4 languages                               │
│ - next build passes                                     │
│                                                         │
│ ---                                                     │
│ Phase 7: Final Integration & Testing ✅                 │
│                                                         │
│ Goal: End-to-end testing, performance optimization,     │
│ deployment readiness.                                   │
│                                                         │
│ Tasks:                                                  │
│                                                         │
│ 1. End-to-End Flow Testing                              │
│   - Lead conversion: Create lead → convert → verify     │
│ account/contact/deal/activity log                       │
│   - Deal lifecycle: Create deal → move stages → mark    │
│ won → verify timeline/reports                           │
│   - Activity flow: Create activity → complete → verify  │
│ timeline                                                │
│   - Team flow: Invite member → assign deal → verify     │
│ access                                                  │
│ 2. Performance Audit                                    │
│   - Measure list page load times (target < 1s)          │
│   - Check DnD frame rate (target 60fps)                 │
│   - Optimize queries (EXPLAIN ANALYZE)                  │
│   - Add missing indexes                                 │
│   - Verify pagination on all lists                      │
│   - Lazy load heavy components                          │
│ 3. RLS Security Audit                                   │
│   - Test cross-company access (should fail)             │
│   - Test admin vs member permissions                    │
│   - Test cascade deletes with RLS                       │
│   - Test edge cases (deleted user, removed member)      │
│ 4. i18n Completeness Check                              │
│   - Audit all screens in each language                  │
│   - Check for hard-coded English text                   │
│   - Verify missing translation keys                     │
│   - Test date/currency formatting per locale            │
│ 5. Build & Type Check                                   │
│   - Run next build - must pass                          │
│   - Run tsc --noEmit - must pass                        │
│   - Fix TypeScript errors                               │
│   - Fix build warnings                                  │
│ 6. Smoke Test Checklist                                 │
│   - Signup → onboarding → dashboard                     │
│   - Create lead → convert → verify entities             │
│   - Create deal → move stages → mark won → verify       │
│ report                                                  │
│   - Create activity → complete → verify timeline        │
│   - Invite team → switch owner → verify access          │
│   - Switch language → verify UI                         │
│   - Filter/search entities → verify results             │
│   - Mobile view → verify responsive                     │
│ 7. Documentation                                        │
│   - README.md (project overview, setup)                 │
│   - SETUP.md (Supabase setup, env vars, migrations)     │
│   - DEPLOYMENT.md (Vercel deployment guide)             │
│   - ARCHITECTURE.md (folder structure, query layer,     │
│ RLS)                                                    │
│                                                         │
│ Deliverables:                                           │
│ - All smoke tests pass                                  │
│ - Performance targets met                               │
│ - Security verified                                     │
│ - i18n complete                                         │
│ - Production ready                                      │
│ - Documentation complete                                │
│                                                         │
│ Verification:                                           │
│ - All smoke tests pass                                  │
│ - Performance < 1s load, 60fps DnD                      │
│ - RLS prevents cross-company access                     │
│ - 4 languages complete                                  │
│ - next build passes                                     │
│ - Documentation exists                                  │
│                                                         │
│ ---                                                     │
│ Critical Files to Create First                          │
│                                                         │
│ These files are foundational and must be created before │
│  other work:                                            │
│                                                         │
│ 1. supabase/migrations/001_initial_schema.sql           │
│   - Foundation tables: companies, profiles,             │
│ company_members                                         │
│   - RLS policies for multi-tenancy                      │
│   - This is the bedrock                                 │
│ 2. lib/supabase/server.ts                               │
│   - Server-side Supabase client                         │
│   - Required for all server components                  │
│ 3. queries/auth.ts                                      │
│   - getCurrentUser(), getUserCompanies(),               │
│ getCurrentCompanyMember()                               │
│   - Required for middleware and protected routes        │
│ 4. lib/i18n/index.ts + dictionaries                     │
│   - getDictionary(), useTranslation() hook              │
│   - Must be set up before any UI work                   │
│ 5. app/(dashboard)/layout.tsx                           │
│   - Authenticated layout with navigation                │
│   - Sets structure for all CRM pages                    │
│                                                         │
│ ---                                                     │
│ Risk Areas & Mitigation                                 │
│                                                         │
│ 1. RLS Complexity                                       │
│                                                         │
│ - Risk: Policies too complex, performance issues        │
│ - Mitigation: Keep policies simple (company_id check),  │
│ test in SQL editor, document logic                      │
│                                                         │
│ 2. DnD Performance                                      │
│                                                         │
│ - Risk: Drag-drop sluggish with many deals              │
│ - Mitigation: Limit deals per stage (50 max), use       │
│ React.memo, test with 100+ deals                        │
│                                                         │
│ 3. Timezone Handling                                    │
│                                                         │
│ - Risk: Inconsistent date display                       │
│ - Mitigation: Always store UTC, always display user     │
│ timezone (date-fns-tz), document approach               │
│                                                         │
│ 4. Multi-Currency Aggregation                           │
│                                                         │
│ - Risk: Incorrect totals when mixing currencies         │
│ - Mitigation: Do NOT convert, group by currency, show   │
│ breakdown, document limitation                          │
│                                                         │
│ 5. Orphaned Data                                        │
│                                                         │
│ - Risk: Deleted users leave orphaned records            │
│ - Mitigation: Use ON DELETE SET NULL, show "(Deleted    │
│ User)", consider soft delete                            │
│                                                         │
│ 6. i18n Completeness                                    │
│                                                         │
│ - Risk: Missing translations                            │
│ - Mitigation: Add i18n per feature (not at end), use    │
│ TypeScript to enforce structure                         │
│                                                         │
│ 7. Query Performance                                    │
│                                                         │
│ - Risk: Slow queries with large datasets                │
│ - Mitigation: Add indexes proactively, use pagination   │
│ (limit 50), profile with EXPLAIN ANALYZE                │
│                                                         │
│ ---                                                     │
│ Delivery Checklist (Per Phase)                          │
│                                                         │
│ Before marking any phase complete, verify:              │
│                                                         │
│ - Migration: Applied to Supabase, RLS active, indexes   │
│ added                                                   │
│ - Types: TypeScript types in types/crm/*, no any        │
│ - Query Layer: Functions in queries/crm/*, multi-tenant │
│  checks, error handling                                 │
│ - UI: Components in app/(dashboard)/*,                  │
│ loading/error/empty states                              │
│ - i18n: All text in all 4 dictionaries, no hard-coded   │
│ strings                                                 │
│ - Build: next build passes, TypeScript strict passes    │
│ - Manual Test: CRUD tested, edge cases verified         │
│ - Activity Log: Critical actions create timeline events │
│  (Phase 4+)                                             │
│                                                         │
│ ---                                                     │
│ Post-MVP Roadmap (V1)                                   │
│                                                         │
│ After MVP completion, consider:                         │
│                                                         │
│ 1. CSV Import/Export                                    │
│ 2. Saved Filters/Views                                  │
│ 3. Duplicate Detection & Merge                          │
│ 4. Basic Automation (auto-create follow-up on stage     │
│ change)                                                 │
│ 5. Email Integration                                    │
│ 6. Calendar Integration                                 │
│                                                         │
│ ---                                                     │
│ Summary                                                 │
│                                                         │
│ This plan follows a sequential, phased approach         │
│ starting from foundation (Phase 0) and building up to a │
│  complete MVP CRM (Phase 7). Each phase follows the     │
│ mandatory delivery checklist from CRM_RULES.md          │
│ (migration + types + query + UI + i18n + build).        │
│                                                         │
│ Total Estimated Time: 9 weeks (Phase 0-7)               │
│                                                         │
│ Key Success Factors:                                    │
│ - Strict adherence to multi-tenant architecture         │
│ (company_id + RLS on every table)                       │
│ - Query layer discipline (no direct Supabase in UI)     │
│ - i18n from day 1 (all 4 languages)                     │
│ - Build gate enforcement (next build must pass before   │
│ moving on)                                              │
│                                                         │
│ Ready to begin implementation!                          │

---

Phase 8: UI Redesign (Soft Modern Premium)

Goal:
- Upgrade UI/UX language to a soft, modern, premium visual system while preserving existing product behavior.

Tasks:
1. Design foundation (tokens + typography + surface rules)
2. Primitive component refresh (button/input/select/card/dialog)
3. App shell refresh (sidebar/header/dashboard shell)
4. Auth/onboarding redesign
5. CRM page visual pass
6. Mobile-first polish + QA

Verification:
- Behavior parity with current flows
- i18n integrity across 4 languages
- type-check/build pass

Reference plan:
- docs/UI_REDESIGN_PLAN.md
