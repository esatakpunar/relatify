import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getLeads, createLead } from '@/queries/crm/leads';
import { getUserCompanies, getCompanyMemberSummaries } from '@/queries/auth';
import type { LeadFilters, LeadInsert } from '@/types/crm/leads';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's company
    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '50');

    const filters: LeadFilters = {
      status: (searchParams.get('status') as LeadFilters['status']) || undefined,
      source: (searchParams.get('source') as LeadFilters['source']) || undefined,
      owner_id: searchParams.get('owner_id') || undefined,
      search: searchParams.get('search') || undefined,
    };

    // Remove undefined values
    Object.keys(filters).forEach((key) => {
      if (filters[key as keyof LeadFilters] === undefined) {
        delete filters[key as keyof LeadFilters];
      }
    });

    const result = await getLeads(companyId, filters, page, pageSize);
    const owners = await getCompanyMemberSummaries(companyId);
    const currentMember = companies.find((company) => company.company_id === companyId);

    return NextResponse.json({
      ...result,
      owners,
      currentUserRole: currentMember?.role ?? 'member',
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's company
    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;

    const body = await request.json();

    const leadData: LeadInsert = {
      company_id: companyId,
      created_by: user.id,
      name: body.name,
      company_name: body.company_name,
      email: body.email,
      phone: body.phone,
      source: body.source,
      status: body.status || 'new',
      notes: body.notes,
      owner_id: body.owner_id || user.id,
    };

    const lead = await createLead(leadData);

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json(
      { error: 'Failed to create lead' },
      { status: 500 }
    );
  }
}
