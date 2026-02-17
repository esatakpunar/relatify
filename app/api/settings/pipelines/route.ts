import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getPipelines, getPipelineWithStages, createPipeline } from '@/queries/crm/pipelines';

export async function GET(_request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const pipelines = await getPipelines(companyId);
    const withStages = await Promise.all(
      pipelines.map((pipeline) => getPipelineWithStages(pipeline.id, companyId))
    );

    return NextResponse.json(withStages.filter(Boolean));
  } catch (error) {
    console.error('Error fetching settings pipelines:', error);
    return NextResponse.json({ error: 'Failed to fetch pipelines' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const body = await request.json();

    const pipeline = await createPipeline({
      company_id: companyId,
      created_by: user.id,
      name: body.name,
      is_default: !!body.is_default,
    });

    return NextResponse.json(pipeline, { status: 201 });
  } catch (error) {
    console.error('Error creating settings pipeline:', error);
    return NextResponse.json({ error: 'Failed to create pipeline' }, { status: 500 });
  }
}
