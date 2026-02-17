import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies, getCompanyMemberSummaries } from '@/queries/auth';
import { getAccounts, createAccount } from '@/queries/crm/accounts';
import type { AccountFilters, AccountInsert } from '@/types/crm/accounts';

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

    const filters: AccountFilters = {
      owner_id: searchParams.get('owner_id') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const result = await getAccounts(companyId, filters, page, pageSize);
    const owners = await getCompanyMemberSummaries(companyId);

    return NextResponse.json({
      ...result,
      owners,
      currentUserRole: currentMember?.role ?? 'member',
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch accounts' },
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

    const payload: AccountInsert = {
      company_id: companyId,
      created_by: user.id,
      owner_id: body.owner_id || user.id,
      name: body.name,
      domain: body.domain,
      industry: body.industry,
      segment: body.segment,
      country: body.country,
    };

    const account = await createAccount(payload);
    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    console.error('Error creating account:', error);
    return NextResponse.json(
      { error: 'Failed to create account' },
      { status: 500 }
    );
  }
}
