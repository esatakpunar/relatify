import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies, getCompanyMemberSummaries } from '@/queries/auth';
import { getAccounts } from '@/queries/crm/accounts';
import { getContacts, createContact } from '@/queries/crm/contacts';
import type { ContactFilters, ContactInsert } from '@/types/crm/contacts';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const currentMember = companies.find((company) => company.company_id === companyId);

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '50', 10);

    const filters: ContactFilters = {
      account_id: searchParams.get('account_id') || undefined,
      owner_id: searchParams.get('owner_id') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const result = await getContacts(companyId, filters, page, pageSize);
    const owners = await getCompanyMemberSummaries(companyId);
    const accounts = await getAccounts(companyId, undefined, 1, 200);

    return NextResponse.json({
      ...result,
      owners,
      accounts: accounts.data,
      currentUserRole: currentMember?.role ?? 'member',
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const body = await request.json();

    const payload: ContactInsert = {
      company_id: companyId,
      created_by: user.id,
      owner_id: body.owner_id || user.id,
      account_id: body.account_id || null,
      full_name: body.full_name,
      email: body.email,
      phone: body.phone,
      title: body.title,
      is_primary: !!body.is_primary,
    };

    const contact = await createContact(payload);
    return NextResponse.json(contact, { status: 201 });
  } catch (error) {
    console.error('Error creating contact:', error);
    return NextResponse.json(
      { error: 'Failed to create contact' },
      { status: 500 }
    );
  }
}
