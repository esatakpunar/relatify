'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/store';
import { formatDate } from '@/lib/utils';
import type { Notification } from '@/types/notifications';

interface NotificationResponse {
  items: Notification[];
  unread: number;
}

export function NotificationCenter() {
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    const response = await fetch('/api/notifications?limit=12');
    if (!response.ok) {
      return;
    }

    const data = (await response.json()) as NotificationResponse;
    setItems(data.items);
    setUnread(data.unread);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (open) {
      void load();
    }
  }, [open, load]);

  const markRead = async (id: string) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    await load();
  };

  const markAllRead = async () => {
    await fetch('/api/notifications/read-all', { method: 'PATCH' });
    await load();
  };

  return (
    <div className="relative z-50">
      <Button variant="ghost" size="icon" onClick={() => setOpen((prev) => !prev)}>
        <Bell className="h-5 w-5" />
      </Button>
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-semibold text-destructive-foreground">
          {unread}
        </span>
      )}

      {open && (
        <div className="absolute right-0 z-[140] mt-2 w-96 overflow-hidden rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <p className="text-sm font-semibold">{t('notifications.title')}</p>
            <button
              type="button"
              className="text-xs text-muted-foreground hover:underline"
              onClick={() => void markAllRead()}
            >
              {t('notifications.markAllRead')}
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                {t('notifications.empty')}
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`w-full cursor-pointer rounded-lg border px-2 py-2 text-left transition-colors hover:bg-gray-100 hover:border-border dark:hover:bg-zinc-800 ${
                    item.read_at
                      ? 'border-transparent'
                      : 'border-transparent bg-sky-50 dark:bg-sky-900/20'
                  }`}
                  onClick={async () => {
                    await markRead(item.id);
                    if (item.related_type && item.related_id) {
                      const routeMap: Record<string, string> = {
                        lead: '/leads',
                        account: '/accounts',
                        contact: '/contacts',
                        deal: '/deals',
                      };
                      const base = routeMap[item.related_type];
                      if (base) {
                        router.push(`${base}/${item.related_id}`);
                        setOpen(false);
                      }
                    }
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{item.title}</p>
                    {!item.read_at && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                  {item.message && <p className="mt-1 text-xs text-muted-foreground">{item.message}</p>}
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(item.created_at, 'short')}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
