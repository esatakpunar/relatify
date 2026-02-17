import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { createStage } from '@/queries/crm/pipelines';

export async function POST(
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

    const stage = await createStage({
      company_id: companyId,
      pipeline_id: id,
      name: body.name,
      position: body.position,
      type: body.type || 'open',
    });

    return NextResponse.json(stage, { status: 201 });
  } catch (error) {
    console.error('Error creating stage:', error);
    const message = error instanceof Error ? error.message : 'Failed to create stage';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
