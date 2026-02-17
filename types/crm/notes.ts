import type { RelatedType } from '@/types/crm/activities';

export interface Note {
  id: string;
  company_id: string;
  content: string;
  related_type: RelatedType;
  related_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface NoteInsert {
  company_id: string;
  content: string;
  related_type: RelatedType;
  related_id: string;
  created_by: string;
}

export interface NoteUpdate {
  content?: string;
}
