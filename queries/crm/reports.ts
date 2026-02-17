import { createClient } from '@/lib/supabase/server';

export interface DateRange {
  from: string;
  to: string;
}

export interface PipelineStageReportItem {
  stage_id: string;
  stage_name: string;
  stage_type: 'open' | 'won' | 'lost';
  deal_count: number;
  values_by_currency: Record<string, number>;
}

export interface OwnerPerformanceItem {
  owner_id: string | null;
  owner_name: string;
  won: number;
  lost: number;
  win_rate: number;
  avg_days_to_close: number;
}

export interface WonLostTrendItem {
  period: string;
  won_count: number;
  lost_count: number;
  won_value: number;
  lost_value: number;
}

export interface LeadConversionMetrics {
  total_leads: number;
  converted_leads: number;
  conversion_rate: number;
}

function toIsoDate(date: Date): string {
  return date.toISOString();
}

export function getDateRange(days: number): DateRange {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);

  return {
    from: toIsoDate(from),
    to: toIsoDate(to),
  };
}

function weekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function getOwnerMap(companyId: string): Promise<Map<string, string>> {
  const supabase = await createClient();

  const { data: membersRaw } = await supabase
    .from('company_members')
    .select('user_id')
    .eq('company_id', companyId);

  const members = (membersRaw || []) as Array<{ user_id: string }>;
  const userIds = members.map((m) => m.user_id);
  if (userIds.length === 0) return new Map();

  const { data: profilesRaw } = await supabase
    .from('profiles')
    .select('user_id, full_name')
    .in('user_id', userIds);

  const profiles = (profilesRaw || []) as Array<{ user_id: string; full_name: string }>;

  return new Map((profiles || []).map((p) => [p.user_id, p.full_name]));
}

export async function getPipelineValueByStage(
  pipelineId: string,
  companyId: string
): Promise<PipelineStageReportItem[]> {
  const supabase = await createClient();

  const [{ data: stages }, { data: deals }] = await Promise.all([
    supabase
      .from('crm_pipeline_stages')
      .select('id, name, type')
      .eq('company_id', companyId)
      .eq('pipeline_id', pipelineId)
      .order('position', { ascending: true }),
    supabase
      .from('crm_deals')
      .select('stage_id, value, currency')
      .eq('company_id', companyId)
      .eq('pipeline_id', pipelineId),
  ]);

  const byStage = new Map<string, PipelineStageReportItem>();

  for (const stage of (stages || []) as Array<{ id: string; name: string; type: 'open' | 'won' | 'lost' }>) {
    byStage.set(stage.id, {
      stage_id: stage.id,
      stage_name: stage.name,
      stage_type: stage.type,
      deal_count: 0,
      values_by_currency: {},
    });
  }

  for (const deal of (deals || []) as Array<{ stage_id: string; value: number; currency: string }>) {
    const item = byStage.get(deal.stage_id);
    if (!item) continue;
    item.deal_count += 1;
    item.values_by_currency[deal.currency] = (item.values_by_currency[deal.currency] || 0) + Number(deal.value || 0);
  }

  return Array.from(byStage.values());
}

export async function getOwnerPerformance(
  companyId: string,
  dateRange: DateRange
): Promise<OwnerPerformanceItem[]> {
  const supabase = await createClient();
  const ownerMap = await getOwnerMap(companyId);

  const { data: deals } = await supabase
    .from('crm_deals')
    .select('owner_id, created_at, won_at, lost_at')
    .eq('company_id', companyId)
    .or(`won_at.not.is.null,lost_at.not.is.null`)
    .gte('created_at', dateRange.from)
    .lte('created_at', dateRange.to);

  const byOwner = new Map<string, OwnerPerformanceItem & { close_days_sum: number; close_days_count: number }>();

  for (const deal of (deals || []) as Array<{ owner_id: string | null; created_at: string; won_at: string | null; lost_at: string | null }>) {
    const key = deal.owner_id || 'unknown';
    const entry = byOwner.get(key) || {
      owner_id: deal.owner_id,
      owner_name: deal.owner_id ? ownerMap.get(deal.owner_id) || 'Unknown User' : 'Unassigned',
      won: 0,
      lost: 0,
      win_rate: 0,
      avg_days_to_close: 0,
      close_days_sum: 0,
      close_days_count: 0,
    };

    let closeDate: string | null = null;
    if (deal.won_at) {
      entry.won += 1;
      closeDate = deal.won_at;
    }
    if (deal.lost_at) {
      entry.lost += 1;
      closeDate = deal.lost_at;
    }

    if (closeDate) {
      const created = new Date(deal.created_at).getTime();
      const closed = new Date(closeDate).getTime();
      const days = Math.max(0, (closed - created) / 86400000);
      entry.close_days_sum += days;
      entry.close_days_count += 1;
    }

    byOwner.set(key, entry);
  }

  return Array.from(byOwner.values()).map((item) => {
    const totalClosed = item.won + item.lost;
    return {
      owner_id: item.owner_id,
      owner_name: item.owner_name,
      won: item.won,
      lost: item.lost,
      win_rate: totalClosed > 0 ? Number(((item.won / totalClosed) * 100).toFixed(2)) : 0,
      avg_days_to_close: item.close_days_count > 0
        ? Number((item.close_days_sum / item.close_days_count).toFixed(2))
        : 0,
    };
  });
}

export async function getWonLostTrend(
  companyId: string,
  dateRange: DateRange,
  groupBy: 'week' | 'month' = 'week'
): Promise<WonLostTrendItem[]> {
  const supabase = await createClient();

  const { data: deals } = await supabase
    .from('crm_deals')
    .select('value, won_at, lost_at')
    .eq('company_id', companyId)
    .or(`won_at.not.is.null,lost_at.not.is.null`)
    .gte('created_at', dateRange.from)
    .lte('created_at', dateRange.to);

  const trend = new Map<string, WonLostTrendItem>();

  for (const deal of (deals || []) as Array<{ value: number; won_at: string | null; lost_at: string | null }>) {
    if (deal.won_at) {
      const key = groupBy === 'week' ? weekKey(new Date(deal.won_at)) : monthKey(new Date(deal.won_at));
      const item = trend.get(key) || { period: key, won_count: 0, lost_count: 0, won_value: 0, lost_value: 0 };
      item.won_count += 1;
      item.won_value += Number(deal.value || 0);
      trend.set(key, item);
    }

    if (deal.lost_at) {
      const key = groupBy === 'week' ? weekKey(new Date(deal.lost_at)) : monthKey(new Date(deal.lost_at));
      const item = trend.get(key) || { period: key, won_count: 0, lost_count: 0, won_value: 0, lost_value: 0 };
      item.lost_count += 1;
      item.lost_value += Number(deal.value || 0);
      trend.set(key, item);
    }
  }

  return Array.from(trend.values()).sort((a, b) => a.period.localeCompare(b.period));
}

export async function getLeadConversionRate(
  companyId: string,
  dateRange: DateRange
): Promise<LeadConversionMetrics> {
  const supabase = await createClient();

  const [{ count: total }, { count: converted }] = await Promise.all([
    supabase
      .from('crm_leads')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .gte('created_at', dateRange.from)
      .lte('created_at', dateRange.to),
    supabase
      .from('crm_leads')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'converted')
      .gte('converted_at', dateRange.from)
      .lte('converted_at', dateRange.to),
  ]);

  const totalLeads = total || 0;
  const convertedLeads = converted || 0;

  return {
    total_leads: totalLeads,
    converted_leads: convertedLeads,
    conversion_rate: totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(2)) : 0,
  };
}

export async function getDealsByExpectedClose(
  companyId: string,
  dateRange: DateRange
): Promise<Array<{ id: string; title: string; expected_close_date: string; value: number; currency: string }>> {
  const supabase = await createClient();

  const fromDate = dateRange.from.slice(0, 10);
  const toDate = dateRange.to.slice(0, 10);

  const { data, error } = await supabase
    .from('crm_deals')
    .select('id, title, expected_close_date, value, currency')
    .eq('company_id', companyId)
    .not('expected_close_date', 'is', null)
    .is('won_at', null)
    .is('lost_at', null)
    .gte('expected_close_date', fromDate)
    .lte('expected_close_date', toDate)
    .order('expected_close_date', { ascending: true })
    .limit(50);

  if (error) {
    throw new Error(`Failed to fetch expected close deals: ${error.message}`);
  }

  return (data || []) as Array<{ id: string; title: string; expected_close_date: string; value: number; currency: string }>;
}

export async function getDashboardKpis(companyId: string): Promise<{
  as_of: string;
  open_pipeline_value_by_currency: Record<string, number>;
  deals_closing_this_month: number;
  overdue_activities: number;
  lead_conversion_rate_30d: number;
  win_rate_30d: number;
}> {
  const supabase = await createClient();
  const now = new Date();
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const endOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));
  const range30 = getDateRange(30);

  const [openDealsRes, closingThisMonthRes, overdueRes, leadConv, ownerPerf] = await Promise.all([
    supabase
      .from('crm_deals')
      .select('value, currency')
      .eq('company_id', companyId)
      .is('won_at', null)
      .is('lost_at', null),
    supabase
      .from('crm_deals')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .not('expected_close_date', 'is', null)
      .is('won_at', null)
      .is('lost_at', null)
      .gte('expected_close_date', startOfMonth.toISOString().slice(0, 10))
      .lte('expected_close_date', endOfMonth.toISOString().slice(0, 10)),
    supabase
      .from('crm_activities')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .is('completed_at', null)
      .lt('due_at', new Date().toISOString()),
    getLeadConversionRate(companyId, range30),
    getOwnerPerformance(companyId, range30),
  ]);

  const openPipelineValueByCurrency: Record<string, number> = {};

  for (const row of (openDealsRes.data || []) as Array<{ value: number; currency: string }>) {
    openPipelineValueByCurrency[row.currency] = (openPipelineValueByCurrency[row.currency] || 0) + Number(row.value || 0);
  }

  const totalWon = ownerPerf.reduce((sum, row) => sum + row.won, 0);
  const totalLost = ownerPerf.reduce((sum, row) => sum + row.lost, 0);
  const winRate = totalWon + totalLost > 0 ? Number(((totalWon / (totalWon + totalLost)) * 100).toFixed(2)) : 0;

  return {
    as_of: new Date().toISOString(),
    open_pipeline_value_by_currency: openPipelineValueByCurrency,
    deals_closing_this_month: closingThisMonthRes.count || 0,
    overdue_activities: overdueRes.count || 0,
    lead_conversion_rate_30d: leadConv.conversion_rate,
    win_rate_30d: winRate,
  };
}
