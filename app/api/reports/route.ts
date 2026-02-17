import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import {
  getDateRange,
  getPipelineValueByStage,
  getOwnerPerformance,
  getWonLostTrend,
  getLeadConversionRate,
  getDealsByExpectedClose,
} from '@/queries/crm/reports';
import { getPipelines } from '@/queries/crm/pipelines';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const days = parseInt(request.nextUrl.searchParams.get('days') || '30', 10);
    const groupBy = (request.nextUrl.searchParams.get('groupBy') as 'week' | 'month') || 'week';

    const range = getDateRange(days);
    const pipelines = await getPipelines(companyId);
    const pipelineId = request.nextUrl.searchParams.get('pipeline_id')
      || pipelines.find((p) => p.is_default)?.id
      || pipelines[0]?.id;

    const [pipelineByStage, ownerPerformance, wonLostTrend, leadConversion, dealsByExpectedClose] = await Promise.all([
      pipelineId ? getPipelineValueByStage(pipelineId, companyId) : Promise.resolve([]),
      getOwnerPerformance(companyId, range),
      getWonLostTrend(companyId, range, groupBy),
      getLeadConversionRate(companyId, range),
      getDealsByExpectedClose(companyId, range),
    ]);

    return NextResponse.json({
      range,
      pipelines,
      selectedPipelineId: pipelineId || null,
      pipelineByStage,
      ownerPerformance,
      wonLostTrend,
      leadConversion,
      dealsByExpectedClose,
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}
