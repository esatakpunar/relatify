import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { moveDealToStage } from '@/queries/crm/deals';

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

    if (!body.stage_id) {
      return NextResponse.json({ error: 'stage_id is required' }, { status: 400 });
    }

    const deal = await moveDealToStage(id, companyId, body.stage_id);
    return NextResponse.json(deal);
  } catch (error) {
    console.error('Error moving deal:', error);
    return NextResponse.json({ error: 'Failed to move deal' }, { status: 500 });
  }
}
