export type LeadSource =
  | 'website'
  | 'referral'
  | 'social_media'
  | 'cold_call'
  | 'event'
  | 'advertising'
  | 'other';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'unqualified'
  | 'converted';

export interface Lead {
  id: string;
  company_id: string;
  name: string;
  company_name?: string | null;
  email?: string | null;
  phone?: string | null;
  source?: LeadSource | null;
  status: LeadStatus;
  owner_id?: string | null;
  notes?: string | null;
  converted_at?: string | null;
  converted_account_id?: string | null;
  converted_contact_id?: string | null;
  converted_deal_id?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface LeadInsert {
  company_id: string;
  name: string;
  company_name?: string;
  email?: string;
  phone?: string;
  source?: LeadSource;
  status?: LeadStatus;
  owner_id?: string;
  notes?: string;
  created_by: string;
}

export interface LeadUpdate {
  name?: string;
  company_name?: string;
  email?: string;
  phone?: string;
  source?: LeadSource;
  status?: LeadStatus;
  owner_id?: string;
  notes?: string;
}

export interface LeadFilters {
  status?: LeadStatus;
  owner_id?: string;
  source?: LeadSource;
  search?: string;
}

export interface LeadListResponse {
  data: Lead[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface LeadOwner {
  user_id: string;
  full_name: string;
  role: 'admin' | 'member';
}
