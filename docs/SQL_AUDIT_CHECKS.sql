-- Dealogify Phase 7 SQL audit snippets
-- Run these in Supabase SQL editor against staging/production-like data.

-- 1) Verify RLS enabled on critical tables
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'companies','profiles','company_members',
    'crm_leads','crm_accounts','crm_contacts','crm_deals','crm_deal_contacts',
    'crm_pipelines','crm_pipeline_stages',
    'crm_activities','crm_notes','crm_activity_logs',
    'crm_team_invitations','crm_notifications'
  )
ORDER BY tablename;

-- 2) Inspect policies quickly
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3) Performance: check index usage candidates
EXPLAIN ANALYZE
SELECT * FROM crm_leads
WHERE company_id = '00000000-0000-0000-0000-000000000000'
ORDER BY created_at DESC
LIMIT 50;

EXPLAIN ANALYZE
SELECT * FROM crm_deals
WHERE company_id = '00000000-0000-0000-0000-000000000000'
  AND pipeline_id = '00000000-0000-0000-0000-000000000000'
ORDER BY updated_at DESC
LIMIT 50;

EXPLAIN ANALYZE
SELECT * FROM crm_notifications
WHERE recipient_user_id = '00000000-0000-0000-0000-000000000000'
ORDER BY created_at DESC
LIMIT 20;
