# Relatify CRM Setup

## Prerequisites
- Node.js 18+
- npm
- Supabase project
- Supabase CLI (`npm i -g supabase`)

## 1. Install dependencies
```bash
npm install
```

## 2. Configure environment
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 3. Link Supabase project
```bash
supabase login
supabase link --project-ref your-project-ref
```

## 4. Apply migrations
```bash
supabase db push
```

Current migrations include:
- `001_initial_schema.sql`
- `002_crm_leads.sql`
- `003_crm_accounts.sql`
- `004_crm_contacts.sql`
- `005_lead_conversion_fields.sql`
- `006_crm_pipelines.sql`
- `007_crm_deals.sql`
- `008_crm_activities.sql`
- `009_crm_notes.sql`
- `010_crm_activity_logs.sql`
- `011_fix_company_members_rls_recursion.sql`
- `012_fix_companies_rls.sql`
- `013_create_company_with_admin_rpc.sql`
- `014_phase6_settings_notifications.sql`

## 5. Run app
```bash
npm run dev
```
Open `http://localhost:3000`.

## 6. Quality checks
```bash
npm run type-check
npm run build
npm run lint
```

## 7. First-run smoke
1. Signup -> onboarding -> dashboard
2. Create lead -> convert
3. Create deal -> stage move
4. Create activity -> complete
5. Open settings pages
6. Test global search with `Cmd/Ctrl + K`

## Notes
- All business data is company-scoped through RLS.
- API routes should call query modules; avoid direct DB access in UI components.
- If onboarding/company creation fails, confirm migrations `011-014` are applied.
