import { createClient } from '@/lib/supabase/server';
import type { TeamInvitation, TeamMember, TeamRole } from '@/types/settings';

export async function getTeamMembers(companyId: string): Promise<TeamMember[]> {
  const supabase = await createClient();

  const { data: members, error: membersError } = await supabase
    .from('company_members')
    .select('id, company_id, user_id, role')
    .eq('company_id', companyId)
    .order('created_at', { ascending: true });

  if (membersError) {
    throw new Error(`Failed to fetch team members: ${membersError.message}`);
  }

  const userIds = ((members as Array<{ user_id: string }> | null) || []).map((m) => m.user_id);

  const { data: profiles } = await supabase
    .from('profiles')
    .select('user_id, full_name, email')
    .in('user_id', userIds);

  const profileMap = new Map(
    ((profiles as Array<{ user_id: string; full_name: string; email: string | null }> | null) || []).map(
      (profile) => [profile.user_id, profile]
    )
  );

  return ((members as Array<{ id: string; company_id: string; user_id: string; role: TeamRole }> | null) || [])
    .map((member) => {
      const profile = profileMap.get(member.user_id);
      return {
        id: member.id,
        company_id: member.company_id,
        user_id: member.user_id,
        role: member.role,
        full_name: profile?.full_name || 'Unknown User',
        email: profile?.email || null,
      };
    });
}

export async function getTeamInvitations(companyId: string): Promise<TeamInvitation[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_team_invitations' as never)
    .select('id, company_id, email, role, status, invited_by, created_at')
    .eq('company_id', companyId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch invitations: ${error.message}`);
  }

  return (data as TeamInvitation[]) || [];
}

export async function createTeamInvitation(
  companyId: string,
  invitedBy: string,
  email: string,
  role: TeamRole
): Promise<TeamInvitation> {
  const supabase = await createClient();

  const normalizedEmail = email.trim().toLowerCase();

  const { data, error } = await (supabase as any)
    .from('crm_team_invitations')
    .insert({
      company_id: companyId,
      invited_by: invitedBy,
      email: normalizedEmail,
      role,
      status: 'pending',
    })
    .select('id, company_id, email, role, status, invited_by, created_at')
    .single();

  if (error || !data) {
    throw new Error(`Failed to invite team member: ${error?.message || 'unknown error'}`);
  }

  return data as TeamInvitation;
}

export async function updateMemberRole(
  companyId: string,
  memberId: string,
  role: TeamRole
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('company_members')
    .update({ role } as never)
    .eq('id', memberId)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to update member role: ${error.message}`);
  }
}

export async function removeMember(
  companyId: string,
  memberId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('company_members')
    .delete()
    .eq('id', memberId)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to remove member: ${error.message}`);
  }
}
