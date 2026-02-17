import { createClient } from '@/lib/supabase/server';
import type {
  Contact,
  ContactInsert,
  ContactUpdate,
  ContactFilters,
  ContactListResponse,
} from '@/types/crm/contacts';

export async function getContacts(
  companyId: string,
  filters?: ContactFilters,
  page: number = 1,
  pageSize: number = 50
): Promise<ContactListResponse> {
  const supabase = await createClient();

  let query = supabase
    .from('crm_contacts')
    .select('*', { count: 'exact' })
    .eq('company_id', companyId);

  if (filters?.account_id) {
    query = query.eq('account_id', filters.account_id);
  }

  if (filters?.owner_id) {
    query = query.eq('owner_id', filters.owner_id);
  }

  if (filters?.search) {
    query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(`Failed to fetch contacts: ${error.message}`);
  }

  return {
    data: (data as Contact[]) || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getContactsByAccount(
  companyId: string,
  accountId: string
): Promise<Contact[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_contacts')
    .select('*')
    .eq('company_id', companyId)
    .eq('account_id', accountId)
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch contacts by account: ${error.message}`);
  }

  return (data as Contact[]) || [];
}

export async function getContactById(
  id: string,
  companyId: string
): Promise<Contact | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_contacts')
    .select('*')
    .eq('id', id)
    .eq('company_id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Contact;
}

export async function createContact(data: ContactInsert): Promise<Contact> {
  const supabase = await createClient();

  const payload = {
    ...data,
    account_id: data.account_id ?? null,
    email: data.email ?? null,
    phone: data.phone ?? null,
    title: data.title ?? null,
    is_primary: data.is_primary ?? false,
    owner_id: data.owner_id ?? null,
  };

  if (payload.account_id && payload.is_primary) {
    await supabase
      .from('crm_contacts')
      .update({ is_primary: false } as never)
      .eq('company_id', data.company_id)
      .eq('account_id', payload.account_id);
  }

  const { data: contact, error } = await supabase
    .from('crm_contacts')
    .insert(payload as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create contact: ${error.message}`);
  }

  return contact as Contact;
}

export async function updateContact(
  id: string,
  companyId: string,
  data: ContactUpdate
): Promise<Contact> {
  const supabase = await createClient();
  const current = await getContactById(id, companyId);

  if (!current) {
    throw new Error('Contact not found');
  }

  const payload: Record<string, unknown> = {};

  if ('account_id' in data) payload.account_id = data.account_id ?? null;
  if ('full_name' in data) payload.full_name = data.full_name;
  if ('email' in data) payload.email = data.email ?? null;
  if ('phone' in data) payload.phone = data.phone ?? null;
  if ('title' in data) payload.title = data.title ?? null;
  if ('is_primary' in data) payload.is_primary = !!data.is_primary;
  if ('owner_id' in data) payload.owner_id = data.owner_id ?? null;

  const targetAccountId = (payload.account_id as string | null | undefined) ?? current.account_id;
  const makePrimary = payload.is_primary === true;

  if (targetAccountId && makePrimary) {
    await supabase
      .from('crm_contacts')
      .update({ is_primary: false } as never)
      .eq('company_id', companyId)
      .eq('account_id', targetAccountId)
      .neq('id', id);
  }

  const { data: contact, error } = await supabase
    .from('crm_contacts')
    .update(payload as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update contact: ${error.message}`);
  }

  return contact as Contact;
}

export async function deleteContact(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('crm_contacts')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete contact: ${error.message}`);
  }
}

export async function setPrimaryContact(
  companyId: string,
  accountId: string,
  contactId: string
): Promise<void> {
  const supabase = await createClient();

  await supabase
    .from('crm_contacts')
    .update({ is_primary: false } as never)
    .eq('company_id', companyId)
    .eq('account_id', accountId);

  const { error } = await supabase
    .from('crm_contacts')
    .update({ is_primary: true } as never)
    .eq('company_id', companyId)
    .eq('account_id', accountId)
    .eq('id', contactId);

  if (error) {
    throw new Error(`Failed to set primary contact: ${error.message}`);
  }
}
