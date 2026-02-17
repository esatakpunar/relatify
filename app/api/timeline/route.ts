import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getActivitiesByRelated } from '@/queries/crm/activities';
import { getNotesByRelated } from '@/queries/crm/notes';
import { getActivityLogsByRelated } from '@/queries/crm/activity_logs';
import type { RelatedType } from '@/types/crm/activities';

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
    const relatedType = request.nextUrl.searchParams.get('related_type');
    const relatedId = request.nextUrl.searchParams.get('related_id');

    if (!relatedType || !relatedId) {
      return NextResponse.json({ error: 'related_type and related_id are required' }, { status: 400 });
    }

    const parsedRelatedType = relatedType as RelatedType;

    const [activities, notes, logs] = await Promise.all([
      getActivitiesByRelated(companyId, parsedRelatedType, relatedId),
      getNotesByRelated(companyId, parsedRelatedType, relatedId),
      getActivityLogsByRelated(companyId, parsedRelatedType, relatedId),
    ]);

    return NextResponse.json({
      activities,
      notes,
      logs,
    });
  } catch (error) {
    console.error('Error fetching timeline:', error);
    return NextResponse.json({ error: 'Failed to fetch timeline' }, { status: 500 });
  }
}
