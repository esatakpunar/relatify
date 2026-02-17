import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { markNotificationRead } from '@/queries/notifications';

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await markNotificationRead(user.id, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking notification:', error);
    return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 });
  }
}
