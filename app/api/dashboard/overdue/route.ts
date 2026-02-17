import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getActivities, getOverdueActivities } from '@/queries/crm/activities';

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;

    const [topOverdue, allOverdue] = await Promise.all([
      getOverdueActivities(companyId, 5),
      getActivities(companyId, { overdue: true }, 1, 1),
    ]);

    return NextResponse.json({
      count: allOverdue.total,
      items: topOverdue,
    });
  } catch (error) {
    console.error('Error fetching overdue dashboard data:', error);
    return NextResponse.json({ error: 'Failed to fetch overdue dashboard data' }, { status: 500 });
  }
}
