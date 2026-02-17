import { createClient } from '@/lib/supabase/server';
import { createActivityLog } from '@/queries/crm/activity_logs';
import type {
  Deal,
  DealInsert,
  DealUpdate,
  DealFilters,
  DealListResponse,
} from '@/types/crm/deals';

export async function getDeals(
  companyId: string,
  filters?: DealFilters,
  page: number = 1,
  pageSize: number = 50
): Promise<DealListResponse> {
  const supabase = await createClient();

  let query = supabase
    .from('crm_deals')
    .select('*', { count: 'exact' })
    .eq('company_id', companyId);

  if (filters?.pipeline_id) query = query.eq('pipeline_id', filters.pipeline_id);
  if (filters?.stage_id) query = query.eq('stage_id', filters.stage_id);
  if (filters?.owner_id) query = query.eq('owner_id', filters.owner_id);
  if (filters?.search) query = query.ilike('title', `%${filters.search}%`);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(`Failed to fetch deals: ${error.message}`);
  }

  return {
    data: (data as Deal[]) || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getDealsByStage(
  companyId: string,
  pipelineId: string
): Promise<Record<string, Deal[]>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_deals')
    .select('*')
    .eq('company_id', companyId)
    .eq('pipeline_id', pipelineId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch stage deals: ${error.message}`);
  }

  const grouped: Record<string, Deal[]> = {};

  for (const deal of (data as Deal[]) || []) {
    if (!grouped[deal.stage_id]) {
      grouped[deal.stage_id] = [];
    }
    grouped[deal.stage_id].push(deal);
  }

  return grouped;
}

export async function getDealsByPipeline(
  companyId: string,
  pipelineId: string
): Promise<Deal[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_deals')
    .select('*')
    .eq('company_id', companyId)
    .eq('pipeline_id', pipelineId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch pipeline deals: ${error.message}`);
  }

  return (data as Deal[]) || [];
}

export async function getDealById(
  id: string,
  companyId: string
): Promise<Deal | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_deals')
    .select('*')
    .eq('id', id)
    .eq('company_id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Deal;
}

export async function createDeal(data: DealInsert): Promise<Deal> {
  const supabase = await createClient();

  const payload = {
    ...data,
    account_id: data.account_id ?? null,
    owner_id: data.owner_id ?? null,
    expected_close_date: data.expected_close_date ?? null,
    probability: data.probability ?? null,
  };

  const { data: deal, error } = await supabase
    .from('crm_deals')
    .insert(payload as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create deal: ${error.message}`);
  }

  return deal as Deal;
}

export async function updateDeal(
  id: string,
  companyId: string,
  data: DealUpdate
): Promise<Deal> {
  const supabase = await createClient();

  const payload: Record<string, unknown> = {};
  if ('title' in data) payload.title = data.title;
  if ('account_id' in data) payload.account_id = data.account_id ?? null;
  if ('value' in data) payload.value = data.value;
  if ('currency' in data) payload.currency = data.currency;
  if ('pipeline_id' in data) payload.pipeline_id = data.pipeline_id;
  if ('stage_id' in data) payload.stage_id = data.stage_id;
  if ('owner_id' in data) payload.owner_id = data.owner_id ?? null;
  if ('expected_close_date' in data) payload.expected_close_date = data.expected_close_date ?? null;
  if ('probability' in data) payload.probability = data.probability ?? null;
  if ('won_lost_reason' in data) payload.won_lost_reason = data.won_lost_reason ?? null;

  const { data: deal, error } = await supabase
    .from('crm_deals')
    .update(payload as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update deal: ${error.message}`);
  }

  return deal as Deal;
}

export async function deleteDeal(id: string, companyId: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('crm_deals')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete deal: ${error.message}`);
  }
}

export async function moveDealToStage(
  id: string,
  companyId: string,
  stageId: string
): Promise<Deal> {
  const supabase = await createClient();

  const deal = await getDealById(id, companyId);
  if (!deal) {
    throw new Error('Deal not found');
  }

  const { data: stageRaw, error: stageError } = await supabase
    .from('crm_pipeline_stages')
    .select('id, type')
    .eq('id', stageId)
    .eq('company_id', companyId)
    .single();

  const stage = stageRaw as { id: string; type: 'open' | 'won' | 'lost' } | null;

  if (stageError || !stage) {
    throw new Error('Stage not found');
  }

  const updates: Record<string, unknown> = { stage_id: stageId };

  if (stage.type === 'won') {
    updates.won_at = new Date().toISOString();
    updates.lost_at = null;
  }

  if (stage.type === 'lost') {
    updates.lost_at = new Date().toISOString();
    updates.won_at = null;
  }

  if (stage.type === 'open') {
    updates.won_at = null;
    updates.lost_at = null;
    updates.won_lost_reason = null;
  }

  const { data, error } = await supabase
    .from('crm_deals')
    .update(updates as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Failed to move deal: ${error?.message || 'unknown error'}`);
  }

  await createActivityLog({
    company_id: companyId,
    event_type: 'deal_stage_changed',
    related_type: 'deal',
    related_id: id,
    metadata: {
      from_stage_id: deal.stage_id,
      to_stage_id: stageId,
      stage_type: stage.type,
    },
    created_by: deal.owner_id || undefined,
  });

  return data as Deal;
}

export async function markDealWon(
  id: string,
  companyId: string,
  reason?: string
): Promise<Deal> {
  const supabase = await createClient();

  const { data: wonStageRaw, error: stageError } = await supabase
    .from('crm_pipeline_stages')
    .select('id')
    .eq('company_id', companyId)
    .eq('type', 'won')
    .limit(1)
    .single();

  const wonStage = wonStageRaw as { id: string } | null;

  if (stageError || !wonStage) {
    throw new Error('Won stage not found');
  }

  const updated = await updateDeal(id, companyId, {
    stage_id: wonStage.id,
    won_lost_reason: reason || null,
  });

  await createActivityLog({
    company_id: companyId,
    event_type: 'deal_won',
    related_type: 'deal',
    related_id: id,
    metadata: {
      reason: reason || null,
    },
    created_by: updated.owner_id || undefined,
  });

  return updated;
}

export async function markDealLost(
  id: string,
  companyId: string,
  reason?: string
): Promise<Deal> {
  const supabase = await createClient();

  const { data: lostStageRaw, error: stageError } = await supabase
    .from('crm_pipeline_stages')
    .select('id')
    .eq('company_id', companyId)
    .eq('type', 'lost')
    .limit(1)
    .single();

  const lostStage = lostStageRaw as { id: string } | null;

  if (stageError || !lostStage) {
    throw new Error('Lost stage not found');
  }

  const updated = await updateDeal(id, companyId, {
    stage_id: lostStage.id,
    won_lost_reason: reason || null,
  });

  await createActivityLog({
    company_id: companyId,
    event_type: 'deal_lost',
    related_type: 'deal',
    related_id: id,
    metadata: {
      reason: reason || null,
    },
    created_by: updated.owner_id || undefined,
  });

  return updated;
}
