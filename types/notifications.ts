import type { Json } from '@/types/database';

export interface Notification {
  id: string;
  company_id: string;
  recipient_user_id: string;
  type: string;
  title: string;
  message: string;
  related_type: string | null;
  related_id: string | null;
  metadata: Json;
  read_at: string | null;
  created_at: string;
}
