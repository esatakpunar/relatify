import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { getAccountWithContacts, updateAccount, deleteAccount } from '@/queries/crm/accounts';
import type { AccountUpdate } from '@/types/crm/accounts';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const currentMember = companies.find((company) => company.company_id === companyId);
    const { id } = await params;

    const result = await getAccountWithContacts(id, companyId);

    if (!result) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...result,
      currentUserRole: currentMember?.role ?? 'member',
    });
  } catch (error) {
    console.error('Error fetching account:', error);
    return NextResponse.json(
      { error: 'Failed to fetch account' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const { id } = await params;
    const body = await request.json();

    const payload: AccountUpdate = {
      name: body.name,
      domain: body.domain,
      industry: body.industry,
      segment: body.segment,
      country: body.country,
      owner_id: body.owner_id,
    };

    const account = await updateAccount(id, companyId, payload);
    return NextResponse.json(account);
  } catch (error) {
    console.error('Error updating account:', error);
    return NextResponse.json(
      { error: 'Failed to update account' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) {
      return NextResponse.json({ error: 'No company found' }, { status: 404 });
    }

    const companyId = companies[0].company_id;
    const { id } = await params;

    await deleteAccount(id, companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json(
      { error: 'Failed to delete account' },
      { status: 500 }
    );
  }
}
