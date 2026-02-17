export type TeamRole = 'admin' | 'member';

export interface CompanySettings {
  id: string;
  name: string;
  slug: string;
  default_currency: string;
  timezone: string;
}

export interface TeamMember {
  id: string;
  company_id: string;
  user_id: string;
  role: TeamRole;
  full_name: string;
  email: string | null;
}

export interface TeamInvitation {
  id: string;
  company_id: string;
  email: string;
  role: TeamRole;
  status: 'pending' | 'accepted' | 'cancelled';
  invited_by: string | null;
  created_at: string;
}

export interface ProfileSettings {
  user_id: string;
  full_name: string;
  avatar_initials: string;
  timezone: string;
  locale: 'en' | 'tr' | 'de' | 'es';
  email: string | null;
}
