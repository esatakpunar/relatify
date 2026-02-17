import { createClient } from '@/lib/supabase/server';
import type { ActivityLog, ActivityLogInsert, ActivityLogRelatedType } from '@/types/crm/activity_logs';

export async function getActivityLogsByRelated(
  companyId: string,
  relatedType: ActivityLogRelatedType,
  relatedId: string
): Promise<ActivityLog[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_activity_logs')
    .select('*')
    .eq('company_id', companyId)
    .eq('related_type', relatedType)
    .eq('related_id', relatedId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch activity logs: ${error.message}`);
  }

  return (data as ActivityLog[]) || [];
}

export async function createActivityLog(data: ActivityLogInsert): Promise<ActivityLog> {
  const supabase = await createClient();

  const { data: log, error } = await supabase
    .from('crm_activity_logs')
    .insert({
      ...data,
      metadata: data.metadata ?? {},
      created_by: data.created_by ?? null,
    } as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create activity log: ${error.message}`);
  }

  return log as ActivityLog;
}
