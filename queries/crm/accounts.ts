import { createClient } from '@/lib/supabase/server';
import type {
  Account,
  AccountInsert,
  AccountUpdate,
  AccountFilters,
  AccountListResponse,
} from '@/types/crm/accounts';
import type { Contact } from '@/types/crm/contacts';

export async function getAccounts(
  companyId: string,
  filters?: AccountFilters,
  page: number = 1,
  pageSize: number = 50
): Promise<AccountListResponse> {
  const supabase = await createClient();

  let query = supabase
    .from('crm_accounts')
    .select('*', { count: 'exact' })
    .eq('company_id', companyId);

  if (filters?.owner_id) {
    query = query.eq('owner_id', filters.owner_id);
  }

  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,domain.ilike.%${filters.search}%`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(`Failed to fetch accounts: ${error.message}`);
  }

  return {
    data: (data as Account[]) || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getAccountById(
  id: string,
  companyId: string
): Promise<Account | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_accounts')
    .select('*')
    .eq('id', id)
    .eq('company_id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Account;
}

export async function createAccount(data: AccountInsert): Promise<Account> {
  const supabase = await createClient();

  const payload = {
    ...data,
    domain: data.domain ?? null,
    industry: data.industry ?? null,
    segment: data.segment ?? null,
    country: data.country ?? null,
    owner_id: data.owner_id ?? null,
  };

  const { data: account, error } = await supabase
    .from('crm_accounts')
    .insert(payload as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create account: ${error.message}`);
  }

  return account as Account;
}

export async function updateAccount(
  id: string,
  companyId: string,
  data: AccountUpdate
): Promise<Account> {
  const supabase = await createClient();
  const payload: Record<string, unknown> = {};

  if ('name' in data) payload.name = data.name;
  if ('domain' in data) payload.domain = data.domain ?? null;
  if ('industry' in data) payload.industry = data.industry ?? null;
  if ('segment' in data) payload.segment = data.segment ?? null;
  if ('country' in data) payload.country = data.country ?? null;
  if ('owner_id' in data) payload.owner_id = data.owner_id ?? null;

  const { data: account, error } = await supabase
    .from('crm_accounts')
    .update(payload as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update account: ${error.message}`);
  }

  return account as Account;
}

export async function deleteAccount(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('crm_accounts')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete account: ${error.message}`);
  }
}

export async function getAccountWithContacts(
  id: string,
  companyId: string
): Promise<{ account: Account; contacts: Contact[] } | null> {
  const account = await getAccountById(id, companyId);

  if (!account) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('crm_contacts')
    .select('*')
    .eq('company_id', companyId)
    .eq('account_id', id)
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch account contacts: ${error.message}`);
  }

  return {
    account,
    contacts: (data as Contact[]) || [],
  };
}
