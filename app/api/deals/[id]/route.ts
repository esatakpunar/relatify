import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getDealById, updateDeal, deleteDeal, markDealWon, markDealLost } from '@/queries/crm/deals';
import type { DealUpdate } from '@/types/crm/deals';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;

    const deal = await getDealById(id, companyId);
    if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 });

    return NextResponse.json(deal);
  } catch (error) {
    console.error('Error fetching deal:', error);
    return NextResponse.json({ error: 'Failed to fetch deal' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;
    const body = await request.json();

    if (body.action === 'won') {
      const deal = await markDealWon(id, companyId, body.reason);
      return NextResponse.json(deal);
    }

    if (body.action === 'lost') {
      const deal = await markDealLost(id, companyId, body.reason);
      return NextResponse.json(deal);
    }

    const payload: DealUpdate = {
      title: body.title,
      account_id: body.account_id,
      value: body.value,
      currency: body.currency,
      pipeline_id: body.pipeline_id,
      stage_id: body.stage_id,
      owner_id: body.owner_id,
      expected_close_date: body.expected_close_date,
      probability: body.probability,
      won_lost_reason: body.won_lost_reason,
    };

    const deal = await updateDeal(id, companyId, payload);
    return NextResponse.json(deal);
  } catch (error) {
    console.error('Error updating deal:', error);
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;

    await deleteDeal(id, companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting deal:', error);
    return NextResponse.json({ error: 'Failed to delete deal' }, { status: 500 });
  }
}
