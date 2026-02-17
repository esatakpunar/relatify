export interface Contact {
  id: string;
  company_id: string;
  account_id?: string | null;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  title?: string | null;
  is_primary: boolean;
  owner_id?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ContactInsert {
  company_id: string;
  account_id?: string | null;
  full_name: string;
  email?: string;
  phone?: string;
  title?: string;
  is_primary?: boolean;
  owner_id?: string;
  created_by: string;
}

export interface ContactUpdate {
  account_id?: string | null;
  full_name?: string;
  email?: string;
  phone?: string;
  title?: string;
  is_primary?: boolean;
  owner_id?: string;
}

export interface ContactFilters {
  account_id?: string;
  owner_id?: string;
  search?: string;
}

export interface ContactListResponse {
  data: Contact[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
