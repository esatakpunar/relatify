export type ActivityLogRelatedType =
  | 'lead'
  | 'account'
  | 'contact'
  | 'deal'
  | 'activity'
  | 'note';

export interface ActivityLog {
  id: string;
  company_id: string;
  event_type: string;
  related_type: ActivityLogRelatedType;
  related_id: string;
  metadata: Record<string, unknown>;
  created_by?: string | null;
  created_at: string;
}

export interface ActivityLogInsert {
  company_id: string;
  event_type: string;
  related_type: ActivityLogRelatedType;
  related_id: string;
  metadata?: Record<string, unknown>;
  created_by?: string;
}
