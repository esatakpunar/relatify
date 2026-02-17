import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { reorderStages } from '@/queries/crm/pipelines';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const body = await request.json();
    const { id } = await params;

    await reorderStages(companyId, id, body.stage_ids || []);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error reordering stages:', error);
    return NextResponse.json({ error: 'Failed to reorder stages' }, { status: 500 });
  }
}
