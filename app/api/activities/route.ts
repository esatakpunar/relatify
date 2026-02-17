import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies, getCompanyMemberSummaries } from '@/queries/auth';
import {
  getActivities,
  createActivity,
} from '@/queries/crm/activities';
import { getLeads } from '@/queries/crm/leads';
import { getAccounts } from '@/queries/crm/accounts';
import { getContacts } from '@/queries/crm/contacts';
import { getDeals } from '@/queries/crm/deals';
import type { ActivityFilters, ActivityInsert } from '@/types/crm/activities';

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
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '50', 10);

    const filters: ActivityFilters = {
      type: (searchParams.get('type') as ActivityFilters['type']) || undefined,
      assigned_to: searchParams.get('assigned_to') || undefined,
      status: (searchParams.get('status') as ActivityFilters['status']) || undefined,
      overdue: searchParams.get('overdue') === 'true' ? true : undefined,
      search: searchParams.get('search') || undefined,
    };

    const [result, owners, leads, accounts, contacts, deals] = await Promise.all([
      getActivities(companyId, filters, page, pageSize),
      getCompanyMemberSummaries(companyId),
      getLeads(companyId, undefined, 1, 200),
      getAccounts(companyId, undefined, 1, 200),
      getContacts(companyId, undefined, 1, 200),
      getDeals(companyId, undefined, 1, 200),
    ]);

    return NextResponse.json({
      ...result,
      owners,
      relatedOptions: {
        leads: leads.data.map((lead) => ({ id: lead.id, label: lead.name })),
        accounts: accounts.data.map((account) => ({ id: account.id, label: account.name })),
        contacts: contacts.data.map((contact) => ({ id: contact.id, label: contact.full_name })),
        deals: deals.data.map((deal) => ({ id: deal.id, label: deal.title })),
      },
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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
    const body = await request.json();

    const payload: ActivityInsert = {
      company_id: companyId,
      created_by: user.id,
      type: body.type,
      subject: body.subject,
      description: body.description,
      related_type: body.related_type || undefined,
      related_id: body.related_id || undefined,
      assigned_to: body.assigned_to || user.id,
      due_at: body.due_at || undefined,
    };

    const activity = await createActivity(payload);
    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 });
  }
}
