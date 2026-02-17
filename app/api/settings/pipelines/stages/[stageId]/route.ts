import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { updateStage, deleteStage } from '@/queries/crm/pipelines';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ stageId: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const body = await request.json();
    const { stageId } = await params;

    const updated = await updateStage(stageId, companyId, {
      name: body.name,
      type: body.type,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating stage:', error);
    const message = error instanceof Error ? error.message : 'Failed to update stage';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ stageId: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const { stageId } = await params;

    await deleteStage(stageId, companyId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting stage:', error);
    const message = error instanceof Error ? error.message : 'Failed to delete stage';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
