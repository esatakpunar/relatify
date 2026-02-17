export type ActivityType = 'call' | 'email' | 'meeting' | 'task' | 'note';
export type RelatedType = 'lead' | 'account' | 'contact' | 'deal';

export interface Activity {
  id: string;
  company_id: string;
  type: ActivityType;
  subject: string;
  description?: string | null;
  related_type?: RelatedType | null;
  related_id?: string | null;
  assigned_to?: string | null;
  due_at?: string | null;
  completed_at?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityInsert {
  company_id: string;
  type: ActivityType;
  subject: string;
  description?: string;
  related_type?: RelatedType;
  related_id?: string;
  assigned_to?: string;
  due_at?: string;
  created_by: string;
}

export interface ActivityUpdate {
  type?: ActivityType;
  subject?: string;
  description?: string;
  related_type?: RelatedType | null;
  related_id?: string | null;
  assigned_to?: string | null;
  due_at?: string | null;
  completed_at?: string | null;
}

export interface ActivityFilters {
  type?: ActivityType;
  assigned_to?: string;
  status?: 'pending' | 'completed';
  overdue?: boolean;
  related_type?: RelatedType;
  related_id?: string;
  search?: string;
}

export interface ActivityListResponse {
  data: Activity[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
