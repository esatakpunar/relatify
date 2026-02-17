import { createClient } from '@/lib/supabase/server';
import type { Notification } from '@/types/notifications';

interface CreateNotificationInput {
  company_id: string;
  recipient_user_id: string;
  type: string;
  title: string;
  message?: string;
  related_type?: string;
  related_id?: string;
  metadata?: Record<string, unknown>;
}

export async function createNotification(input: CreateNotificationInput): Promise<void> {
  const supabase = await createClient();

  const { error } = await (supabase as any)
    .from('crm_notifications')
    .insert({
      company_id: input.company_id,
      recipient_user_id: input.recipient_user_id,
      type: input.type,
      title: input.title,
      message: input.message || '',
      related_type: input.related_type || null,
      related_id: input.related_id || null,
      metadata: input.metadata || {},
    });

  if (error) {
    throw new Error(`Failed to create notification: ${error.message}`);
  }
}

export async function listNotifications(
  userId: string,
  limit: number = 20
): Promise<Notification[]> {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('crm_notifications')
    .select('*')
    .eq('recipient_user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch notifications: ${error.message}`);
  }

  return (data as Notification[]) || [];
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await (supabase as any)
    .from('crm_notifications')
    .select('id', { count: 'exact', head: true })
    .eq('recipient_user_id', userId)
    .is('read_at', null);

  if (error) {
    throw new Error(`Failed to fetch unread count: ${error.message}`);
  }

  return count || 0;
}

export async function markNotificationRead(
  userId: string,
  notificationId: string
): Promise<void> {
  const supabase = await createClient();

  const { error } = await (supabase as any)
    .from('crm_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .eq('recipient_user_id', userId);

  if (error) {
    throw new Error(`Failed to mark notification as read: ${error.message}`);
  }
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await (supabase as any)
    .from('crm_notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_user_id', userId)
    .is('read_at', null);

  if (error) {
    throw new Error(`Failed to mark all notifications as read: ${error.message}`);
  }
}
