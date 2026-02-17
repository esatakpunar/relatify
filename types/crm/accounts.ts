export interface Account {
  id: string;
  company_id: string;
  name: string;
  domain?: string | null;
  industry?: string | null;
  segment?: string | null;
  country?: string | null;
  owner_id?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AccountInsert {
  company_id: string;
  name: string;
  domain?: string;
  industry?: string;
  segment?: string;
  country?: string;
  owner_id?: string;
  created_by: string;
}

export interface AccountUpdate {
  name?: string;
  domain?: string;
  industry?: string;
  segment?: string;
  country?: string;
  owner_id?: string;
}

export interface AccountFilters {
  owner_id?: string;
  search?: string;
}

export interface AccountListResponse {
  data: Account[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
