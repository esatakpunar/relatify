import { createClient } from '@/lib/supabase/server';
import type { SearchResult } from '@/types/search';

export async function globalSearch(
  companyId: string,
  query: string,
  limit: number = 5
): Promise<SearchResult[]> {
  const supabase = await createClient();
  const safeQuery = query.trim();

  if (safeQuery.length < 2) {
    return [];
  }

  const [leadsRes, accountsRes, contactsRes, dealsRes] = await Promise.all([
    supabase
      .from('crm_leads')
      .select('id, name, company_name, email')
      .eq('company_id', companyId)
      .or(`name.ilike.%${safeQuery}%,email.ilike.%${safeQuery}%`)
      .limit(limit),
    supabase
      .from('crm_accounts')
      .select('id, name, domain')
      .eq('company_id', companyId)
      .or(`name.ilike.%${safeQuery}%,domain.ilike.%${safeQuery}%`)
      .limit(limit),
    supabase
      .from('crm_contacts')
      .select('id, full_name, email')
      .eq('company_id', companyId)
      .or(`full_name.ilike.%${safeQuery}%,email.ilike.%${safeQuery}%`)
      .limit(limit),
    supabase
      .from('crm_deals')
      .select('id, title, value, currency')
      .eq('company_id', companyId)
      .ilike('title', `%${safeQuery}%`)
      .limit(limit),
  ]);

  if (leadsRes.error || accountsRes.error || contactsRes.error || dealsRes.error) {
    throw new Error('Failed to run global search');
  }

  const leads = ((leadsRes.data as Array<{ id: string; name: string; company_name: string | null; email: string | null }> | null) || []).map(
    (item) => ({
      id: item.id,
      type: 'lead' as const,
      title: item.name,
      subtitle: item.email || item.company_name || '',
      href: `/leads/${item.id}`,
    })
  );

  const accounts = ((accountsRes.data as Array<{ id: string; name: string; domain: string | null }> | null) || []).map(
    (item) => ({
      id: item.id,
      type: 'account' as const,
      title: item.name,
      subtitle: item.domain || '',
      href: `/accounts/${item.id}`,
    })
  );

  const contacts = ((contactsRes.data as Array<{ id: string; full_name: string; email: string | null }> | null) || []).map(
    (item) => ({
      id: item.id,
      type: 'contact' as const,
      title: item.full_name,
      subtitle: item.email || '',
      href: `/contacts/${item.id}`,
    })
  );

  const deals = ((dealsRes.data as Array<{ id: string; title: string; value: number; currency: string }> | null) || []).map(
    (item) => ({
      id: item.id,
      type: 'deal' as const,
      title: item.title,
      subtitle: `${item.currency} ${item.value.toLocaleString()}`,
      href: `/deals/${item.id}`,
    })
  );

  return [...leads, ...accounts, ...contacts, ...deals].slice(0, limit * 4);
}
