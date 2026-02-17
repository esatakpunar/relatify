'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { RelatedType, Activity } from '@/types/crm/activities';
import type { Note } from '@/types/crm/notes';
import type { ActivityLog } from '@/types/crm/activity_logs';

interface TimelineProps {
  relatedType: RelatedType;
  relatedId: string;
}

interface TimelineResponse {
  activities: Activity[];
  notes: Note[];
  logs: ActivityLog[];
}

type TimelineEvent = {
  kind: 'activity' | 'note' | 'log';
  id: string;
  created_at: string;
  title: string;
  description?: string;
  raw: Activity | Note | ActivityLog;
};

export function Timeline({ relatedType, relatedId }: TimelineProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const loadTimeline = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/timeline?related_type=${relatedType}&related_id=${relatedId}`);
      if (!response.ok) throw new Error('Failed to load timeline');

      const data = (await response.json()) as TimelineResponse;
      setActivities(data.activities || []);
      setNotes(data.notes || []);
      setLogs(data.logs || []);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [relatedId, relatedType, t]);

  useEffect(() => {
    void loadTimeline();
  }, [loadTimeline]);

  const events = useMemo<TimelineEvent[]>(() => {
    const activityEvents = activities.map((activity) => ({
      kind: 'activity' as const,
      id: activity.id,
      created_at: activity.created_at,
      title: activity.subject,
      description: activity.description || undefined,
      raw: activity,
    }));

    const noteEvents = notes.map((note) => ({
      kind: 'note' as const,
      id: note.id,
      created_at: note.created_at,
      title: t('timeline.noteAdded'),
      description: note.content,
      raw: note,
    }));

    const logEvents = logs.map((log) => ({
      kind: 'log' as const,
      id: log.id,
      created_at: log.created_at,
      title: t(`activityLogs.eventTypes.${log.event_type}`),
      description: undefined,
      raw: log,
    }));

    return [...activityEvents, ...noteEvents, ...logEvents].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [activities, logs, notes, t]);

  const handleCreateNote = async () => {
    if (!newNote.trim()) return;

    try {
      setSavingNote(true);
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newNote,
          related_type: relatedType,
          related_id: relatedId,
        }),
      });

      if (!response.ok) throw new Error('Failed to create note');

      setNewNote('');
      toast.success(t('notes.createSuccess'));
      await loadTimeline();
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('timeline.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder={t('notes.addNote')}
            rows={3}
          />
          <div className="flex justify-end">
            <Button onClick={() => void handleCreateNote()} disabled={savingNote || !newNote.trim()}>
              {savingNote ? t('common.loading') : t('notes.add')}
            </Button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('timeline.empty')}</p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <div key={`${event.kind}-${event.id}`} className="rounded border p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-sm">{event.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(event.created_at, 'long')}</p>
                </div>
                {event.description && (
                  <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{event.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
