import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { updatePipeline, deletePipeline } from '@/queries/crm/pipelines';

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

    const updated = await updatePipeline(id, companyId, {
      name: body.name,
      is_default: body.is_default,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating settings pipeline:', error);
    const message = error instanceof Error ? error.message : 'Failed to update pipeline';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const { id } = await params;

    await deletePipeline(id, companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting settings pipeline:', error);
    const message = error instanceof Error ? error.message : 'Failed to delete pipeline';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
