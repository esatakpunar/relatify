import { createClient } from '@/lib/supabase/server';
import type {
  Activity,
  ActivityInsert,
  ActivityUpdate,
  ActivityFilters,
  ActivityListResponse,
  RelatedType,
} from '@/types/crm/activities';
import { createActivityLog } from '@/queries/crm/activity_logs';

export async function getActivities(
  companyId: string,
  filters?: ActivityFilters,
  page: number = 1,
  pageSize: number = 50
): Promise<ActivityListResponse> {
  const supabase = await createClient();

  let query = supabase
    .from('crm_activities')
    .select('*', { count: 'exact' })
    .eq('company_id', companyId);

  if (filters?.type) query = query.eq('type', filters.type);
  if (filters?.assigned_to) query = query.eq('assigned_to', filters.assigned_to);
  if (filters?.related_type) query = query.eq('related_type', filters.related_type);
  if (filters?.related_id) query = query.eq('related_id', filters.related_id);
  if (filters?.search) query = query.ilike('subject', `%${filters.search}%`);

  if (filters?.status === 'pending') {
    query = query.is('completed_at', null);
  }

  if (filters?.status === 'completed') {
    query = query.not('completed_at', 'is', null);
  }

  if (filters?.overdue) {
    query = query.is('completed_at', null).lt('due_at', new Date().toISOString());
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order('due_at', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(`Failed to fetch activities: ${error.message}`);
  }

  return {
    data: (data as Activity[]) || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getActivitiesByRelated(
  companyId: string,
  relatedType: RelatedType,
  relatedId: string
): Promise<Activity[]> {
  const result = await getActivities(
    companyId,
    {
      related_type: relatedType,
      related_id: relatedId,
    },
    1,
    200
  );

  return result.data;
}

export async function getMyActivities(
  companyId: string,
  userId: string,
  page: number = 1,
  pageSize: number = 50
): Promise<ActivityListResponse> {
  return getActivities(companyId, { assigned_to: userId }, page, pageSize);
}

export async function getOverdueActivities(
  companyId: string,
  limit: number = 5
): Promise<Activity[]> {
  const result = await getActivities(
    companyId,
    {
      overdue: true,
    },
    1,
    limit
  );

  return result.data;
}

export async function getActivityById(
  id: string,
  companyId: string
): Promise<Activity | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_activities')
    .select('*')
    .eq('id', id)
    .eq('company_id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Activity;
}

export async function createActivity(data: ActivityInsert): Promise<Activity> {
  const supabase = await createClient();

  const payload = {
    ...data,
    description: data.description ?? null,
    related_type: data.related_type ?? null,
    related_id: data.related_id ?? null,
    assigned_to: data.assigned_to ?? null,
    due_at: data.due_at ?? null,
  };

  const { data: activity, error } = await supabase
    .from('crm_activities')
    .insert(payload as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create activity: ${error.message}`);
  }

  return activity as Activity;
}

export async function updateActivity(
  id: string,
  companyId: string,
  data: ActivityUpdate
): Promise<Activity> {
  const supabase = await createClient();

  const payload: Record<string, unknown> = {};
  if ('type' in data) payload.type = data.type;
  if ('subject' in data) payload.subject = data.subject;
  if ('description' in data) payload.description = data.description ?? null;
  if ('related_type' in data) payload.related_type = data.related_type ?? null;
  if ('related_id' in data) payload.related_id = data.related_id ?? null;
  if ('assigned_to' in data) payload.assigned_to = data.assigned_to ?? null;
  if ('due_at' in data) payload.due_at = data.due_at ?? null;
  if ('completed_at' in data) payload.completed_at = data.completed_at ?? null;

  const { data: activity, error } = await supabase
    .from('crm_activities')
    .update(payload as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update activity: ${error.message}`);
  }

  return activity as Activity;
}

export async function completeActivity(
  id: string,
  companyId: string,
  userId: string
): Promise<Activity> {
  const activity = await updateActivity(id, companyId, {
    completed_at: new Date().toISOString(),
  });

  await createActivityLog({
    company_id: companyId,
    event_type: 'activity_completed',
    related_type: 'activity',
    related_id: id,
    metadata: {
      subject: activity.subject,
      type: activity.type,
    },
    created_by: userId,
  });

  if (activity.related_type && activity.related_id) {
    await createActivityLog({
      company_id: companyId,
      event_type: 'activity_completed',
      related_type: activity.related_type,
      related_id: activity.related_id,
      metadata: {
        activity_id: id,
        subject: activity.subject,
        type: activity.type,
      },
      created_by: userId,
    });
  }

  return activity;
}

export async function deleteActivity(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('crm_activities')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete activity: ${error.message}`);
  }
}
