import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getPipelines, getPipelineWithStages } from '@/queries/crm/pipelines';
import { getDealsByPipeline } from '@/queries/crm/deals';
import { getAccounts } from '@/queries/crm/accounts';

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
    const pipelines = await getPipelines(companyId);

    if (pipelines.length === 0) {
      return NextResponse.json({ pipelines: [], selectedPipeline: null, stages: [], deals: [], accounts: [] });
    }

    const selectedId = request.nextUrl.searchParams.get('pipeline_id') ||
      pipelines.find((p) => p.is_default)?.id ||
      pipelines[0].id;

    const selectedPipeline = await getPipelineWithStages(selectedId, companyId);
    const deals = await getDealsByPipeline(companyId, selectedId);
    const accounts = await getAccounts(companyId, undefined, 1, 500);

    return NextResponse.json({
      pipelines,
      selectedPipeline,
      stages: selectedPipeline?.stages || [],
      deals,
      accounts: accounts.data,
    });
  } catch (error) {
    console.error('Error fetching pipeline view:', error);
    return NextResponse.json({ error: 'Failed to fetch pipeline view' }, { status: 500 });
  }
}
