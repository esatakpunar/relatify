export type DealCurrency = 'USD' | 'EUR' | 'GBP' | 'TRY';

export interface Deal {
  id: string;
  company_id: string;
  title: string;
  account_id?: string | null;
  value: number;
  currency: DealCurrency;
  pipeline_id: string;
  stage_id: string;
  owner_id?: string | null;
  expected_close_date?: string | null;
  probability?: number | null;
  won_at?: string | null;
  lost_at?: string | null;
  won_lost_reason?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DealInsert {
  company_id: string;
  title: string;
  account_id?: string | null;
  value: number;
  currency: DealCurrency;
  pipeline_id: string;
  stage_id: string;
  owner_id?: string | null;
  expected_close_date?: string | null;
  probability?: number | null;
  created_by: string;
}

export interface DealUpdate {
  title?: string;
  account_id?: string | null;
  value?: number;
  currency?: DealCurrency;
  pipeline_id?: string;
  stage_id?: string;
  owner_id?: string | null;
  expected_close_date?: string | null;
  probability?: number | null;
  won_lost_reason?: string | null;
}

export interface DealFilters {
  pipeline_id?: string;
  stage_id?: string;
  owner_id?: string;
  search?: string;
}

export interface DealListResponse {
  data: Deal[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
