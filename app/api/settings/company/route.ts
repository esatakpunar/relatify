import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getCompanySettings, updateCompanySettings } from '@/queries/settings';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const currentMember = companies.find((item) => item.company_id === companyId);

    const settings = await getCompanySettings(companyId);
    if (!settings) return NextResponse.json({ error: 'Company not found' }, { status: 404 });

    return NextResponse.json({ ...settings, currentUserRole: currentMember?.role ?? 'member' });
  } catch (error) {
    console.error('Error getting company settings:', error);
    return NextResponse.json({ error: 'Failed to fetch company settings' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const currentMember = companies.find((item) => item.company_id === companyId);

    if (currentMember?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const updated = await updateCompanySettings(companyId, {
      name: body.name,
      slug: body.slug,
      default_currency: body.default_currency,
      timezone: body.timezone,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating company settings:', error);
    return NextResponse.json({ error: 'Failed to update company settings' }, { status: 500 });
  }
}
