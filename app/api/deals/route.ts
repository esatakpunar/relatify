import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getDeals, createDeal } from '@/queries/crm/deals';
import { getPipelines } from '@/queries/crm/pipelines';
import { getAccounts } from '@/queries/crm/accounts';
import type { DealFilters, DealInsert } from '@/types/crm/deals';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '50', 10);

    const filters: DealFilters = {
      pipeline_id: searchParams.get('pipeline_id') || undefined,
      stage_id: searchParams.get('stage_id') || undefined,
      owner_id: searchParams.get('owner_id') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const deals = await getDeals(companyId, filters, page, pageSize);
    const pipelines = await getPipelines(companyId);
    const accounts = await getAccounts(companyId, undefined, 1, 500);

    return NextResponse.json({
      ...deals,
      pipelines,
      accounts: accounts.data,
    });
  } catch (error) {
    console.error('Error fetching deals:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const body = await request.json();

    const payload: DealInsert = {
      company_id: companyId,
      created_by: user.id,
      title: body.title,
      account_id: body.account_id || null,
      value: Number(body.value || 0),
      currency: body.currency || 'USD',
      pipeline_id: body.pipeline_id,
      stage_id: body.stage_id,
      owner_id: body.owner_id || user.id,
      expected_close_date: body.expected_close_date || null,
      probability: body.probability ?? null,
    };

    const deal = await createDeal(payload);
    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error('Error creating deal:', error);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}
