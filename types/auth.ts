export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string;
  avatar_initials: string;
  timezone: string;
  locale: 'en' | 'tr' | 'de' | 'es';
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  default_currency: string;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface CompanyMember {
  id: string;
  company_id: string;
  user_id: string;
  role: 'admin' | 'member';
  created_at: string;
  updated_at: string;
  company?: Company;
}

export interface CurrentUser extends User {
  profile?: Profile;
  companies?: CompanyMember[];
}
