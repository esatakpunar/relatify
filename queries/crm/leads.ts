import { createClient } from '@/lib/supabase/server';
import type {
  Lead,
  LeadInsert,
  LeadUpdate,
  LeadFilters,
  LeadListResponse,
} from '@/types/crm/leads';
import { createAccount } from '@/queries/crm/accounts';
import { createContact } from '@/queries/crm/contacts';
import { createDeal } from '@/queries/crm/deals';
import { getPipelines, getPipelineWithStages } from '@/queries/crm/pipelines';
import { createActivityLog } from '@/queries/crm/activity_logs';

export async function getLeads(
  companyId: string,
  filters?: LeadFilters,
  page: number = 1,
  pageSize: number = 50
): Promise<LeadListResponse> {
  const supabase = await createClient();

  let query = supabase
    .from('crm_leads')
    .select('*', { count: 'exact' })
    .eq('company_id', companyId);

  // Apply filters
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }

  if (filters?.owner_id) {
    query = query.eq('owner_id', filters.owner_id);
  }

  if (filters?.source) {
    query = query.eq('source', filters.source);
  }

  if (filters?.search) {
    query = query.or(
      `name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,company_name.ilike.%${filters.search}%`
    );
  }

  // Pagination
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query
    .order('created_at', { ascending: false })
    .range(from, to);

  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Failed to fetch leads: ${error.message}`);
  }

  return {
    data: (data as Lead[]) || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getLeadById(
  id: string,
  companyId: string
): Promise<Lead | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_leads')
    .select('*')
    .eq('id', id)
    .eq('company_id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Lead;
}

export async function createLead(
  data: LeadInsert
): Promise<Lead> {
  const supabase = await createClient();
  const insertData = {
    ...data,
    company_name: data.company_name ?? null,
    email: data.email ?? null,
    phone: data.phone ?? null,
    source: data.source ?? null,
    status: data.status ?? 'new',
    owner_id: data.owner_id ?? null,
    notes: data.notes ?? null,
  };

  const { data: lead, error } = await supabase
    .from('crm_leads')
    // Supabase inferred insert type is too strict in this setup; cast to never to satisfy API overload.
    .insert(insertData as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create lead: ${error.message}`);
  }

  return lead as Lead;
}

export async function updateLead(
  id: string,
  companyId: string,
  data: LeadUpdate
): Promise<Lead> {
  const supabase = await createClient();
  const updateData: Record<string, unknown> = {};

  if ('name' in data) updateData.name = data.name;
  if ('company_name' in data) updateData.company_name = data.company_name ?? null;
  if ('email' in data) updateData.email = data.email ?? null;
  if ('phone' in data) updateData.phone = data.phone ?? null;
  if ('source' in data) updateData.source = data.source ?? null;
  if ('status' in data) updateData.status = data.status;
  if ('owner_id' in data) updateData.owner_id = data.owner_id ?? null;
  if ('notes' in data) updateData.notes = data.notes ?? null;

  const { data: lead, error } = await supabase
    .from('crm_leads')
    .update(updateData as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update lead: ${error.message}`);
  }

  return lead as Lead;
}

export async function deleteLead(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('crm_leads')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete lead: ${error.message}`);
  }
}

export async function searchLeads(
  companyId: string,
  query: string,
  limit: number = 10
): Promise<Lead[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_leads')
    .select('*')
    .eq('company_id', companyId)
    .or(
      `name.ilike.%${query}%,email.ilike.%${query}%,company_name.ilike.%${query}%`
    )
    .limit(limit);

  if (error) {
    throw new Error(`Failed to search leads: ${error.message}`);
  }

  return (data as Lead[]) || [];
}

// Placeholder for Phase 2 - Lead conversion
export async function convertLead(
  leadId: string,
  companyId: string,
  userId: string
): Promise<{
  accountId: string;
  contactId: string;
  dealId: string | null;
}> {
  const supabase = await createClient();
  const lead = await getLeadById(leadId, companyId);

  if (!lead) {
    throw new Error('Lead not found');
  }

  const account = await createAccount({
    company_id: companyId,
    created_by: userId,
    owner_id: lead.owner_id ?? userId,
    name: lead.company_name || lead.name,
    domain: undefined,
    industry: undefined,
    segment: undefined,
    country: undefined,
  });

  const contact = await createContact({
    company_id: companyId,
    created_by: userId,
    owner_id: lead.owner_id ?? userId,
    account_id: account.id,
    full_name: lead.name,
    email: lead.email || undefined,
    phone: lead.phone || undefined,
    title: undefined,
    is_primary: true,
  });

  const pipelines = await getPipelines(companyId);
  const defaultPipeline = pipelines.find((pipeline) => pipeline.is_default) || pipelines[0];
  let createdDealId: string | null = null;

  if (defaultPipeline) {
    const pipelineWithStages = await getPipelineWithStages(defaultPipeline.id, companyId);
    const openStage = pipelineWithStages?.stages.find((stage) => stage.type === 'open');

    if (openStage) {
      const deal = await createDeal({
        company_id: companyId,
        created_by: userId,
        title: lead.company_name ? `${lead.company_name} Opportunity` : `${lead.name} Opportunity`,
        account_id: account.id,
        value: 0,
        currency: 'USD',
        pipeline_id: defaultPipeline.id,
        stage_id: openStage.id,
        owner_id: lead.owner_id ?? userId,
        expected_close_date: null,
        probability: null,
      });
      createdDealId = deal.id;
    }
  }

  await supabase
    .from('crm_leads')
    .update({
      status: 'converted',
      converted_at: new Date().toISOString(),
      converted_account_id: account.id,
      converted_contact_id: contact.id,
      converted_deal_id: createdDealId,
    } as never)
    .eq('id', leadId)
    .eq('company_id', companyId);

  await createActivityLog({
    company_id: companyId,
    event_type: 'lead_converted',
    related_type: 'lead',
    related_id: leadId,
    metadata: {
      account_id: account.id,
      contact_id: contact.id,
      deal_id: createdDealId,
    },
    created_by: userId,
  });

  return {
    accountId: account.id,
    contactId: contact.id,
    dealId: createdDealId,
  };
}
