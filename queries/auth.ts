import { createClient } from '@/lib/supabase/server';
import type { CurrentUser, Profile, CompanyMember } from '@/types/auth';

export interface CompanyMemberSummary {
  user_id: string;
  role: 'admin' | 'member';
  full_name: string;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email!,
    created_at: user.created_at!,
  };
}

export async function getUserProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function getUserCompanies(
  userId: string
): Promise<CompanyMember[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('company_members')
    .select(
      `
      *,
      company:companies (*)
    `
    )
    .eq('user_id', userId);

  if (error || !data) {
    return [];
  }

  return data.map((member: any) => ({
    ...member,
    company: Array.isArray(member.company) ? member.company[0] : member.company,
  })) as CompanyMember[];
}

export async function getCurrentCompanyMember(
  userId: string,
  companyId: string
): Promise<CompanyMember | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('company_members')
    .select(
      `
      *,
      company:companies (*)
    `
    )
    .eq('user_id', userId)
    .eq('company_id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  const result: any = data;
  return {
    ...result,
    company: Array.isArray(result.company) ? result.company[0] : result.company,
  } as CompanyMember;
}

export async function getCompanyMemberSummaries(
  companyId: string
): Promise<CompanyMemberSummary[]> {
  const supabase = await createClient();

  const { data: membersRaw, error: memberError } = await supabase
    .from('company_members')
    .select('user_id, role')
    .eq('company_id', companyId);

  const members = (membersRaw ?? []) as Array<{
    user_id: string;
    role: 'admin' | 'member';
  }>;

  if (memberError || members.length === 0) {
    return [];
  }

  const userIds = members.map((member) => member.user_id);
  const { data: profilesRaw } = await supabase
    .from('profiles')
    .select('user_id, full_name')
    .in('user_id', userIds);

  const profiles = (profilesRaw ?? []) as Array<{
    user_id: string;
    full_name: string;
  }>;

  const profileMap = new Map(
    profiles.map((profile) => [profile.user_id, profile.full_name])
  );

  return members.map((member) => ({
    user_id: member.user_id,
    role: member.role,
    full_name: profileMap.get(member.user_id) ?? 'Unknown User',
  }));
}
