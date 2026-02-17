import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserCompanies } from '@/queries/auth';
import { createNotification } from '@/queries/notifications';
import {
  getTeamMembers,
  getTeamInvitations,
  createTeamInvitation,
} from '@/queries/company_members';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const companies = await getUserCompanies(user.id);
    if (companies.length === 0) return NextResponse.json({ error: 'No company found' }, { status: 404 });

    const companyId = companies[0].company_id;
    const currentMember = companies.find((item) => item.company_id === companyId);

    const [members, invitations] = await Promise.all([
      getTeamMembers(companyId),
      getTeamInvitations(companyId),
    ]);

    return NextResponse.json({
      members,
      invitations,
      currentUserRole: currentMember?.role ?? 'member',
    });
  } catch (error) {
    console.error('Error fetching team settings:', error);
    return NextResponse.json({ error: 'Failed to fetch team settings' }, { status: 500 });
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
    const currentMember = companies.find((item) => item.company_id === companyId);

    if (currentMember?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const invitation = await createTeamInvitation(
      companyId,
      user.id,
      body.email,
      body.role || 'member'
    );

    const members = await getTeamMembers(companyId);
    const admins = members.filter((item) => item.role === 'admin');
    await Promise.all(
      admins.map((admin) =>
        createNotification({
          company_id: companyId,
          recipient_user_id: admin.user_id,
          type: 'team_invite_created',
          title: 'New team invite',
          message: `${invitation.email} invited as ${invitation.role}`,
          metadata: {
            invitation_id: invitation.id,
          },
        })
      )
    );

    return NextResponse.json(invitation, { status: 201 });
  } catch (error) {
    console.error('Error inviting team member:', error);
    const message = error instanceof Error ? error.message : 'Failed to invite team member';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
