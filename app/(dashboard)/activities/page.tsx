'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, Check, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Activity, ActivityType } from '@/types/crm/activities';
import { formatDate } from '@/lib/utils';
import { ActivityFormDialog } from '@/components/crm/activity-form-dialog';

interface Option {
  id: string;
  label: string;
}

interface ActivitiesApiResponse {
  data: Activity[];
  totalPages: number;
  owners: Array<{ user_id: string; full_name: string }>;
  relatedOptions: {
    leads: Option[];
    accounts: Option[];
    contacts: Option[];
    deals: Option[];
  };
}

export default function ActivitiesPage() {
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [owners, setOwners] = useState<Array<{ user_id: string; full_name: string }>>([]);
  const [relatedOptions, setRelatedOptions] = useState<ActivitiesApiResponse['relatedOptions']>({
    leads: [],
    accounts: [],
    contacts: [],
    deals: [],
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ActivityType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [overdueOnly, setOverdueOnly] = useState(searchParams.get('overdue') === 'true');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<Activity | null>(null);

  const loadActivities = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '50',
      });

      if (search) params.append('search', search);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (overdueOnly) params.append('overdue', 'true');

      const response = await fetch(`/api/activities?${params}`);
      if (!response.ok) throw new Error('Failed to fetch activities');

      const data = (await response.json()) as ActivitiesApiResponse;
      setActivities(data.data || []);
      setTotalPages(data.totalPages || 1);
      setOwners(data.owners || []);
      setRelatedOptions(data.relatedOptions || { leads: [], accounts: [], contacts: [], deals: [] });
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [overdueOnly, page, search, statusFilter, t, typeFilter]);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  const handleCreate = async (data: Partial<Activity>) => {
    try {
      const response = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create activity');

      toast.success(t('activities.createSuccess'));
      await loadActivities();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleUpdate = async (data: Partial<Activity>) => {
    if (!editingActivity) return;

    try {
      const response = await fetch(`/api/activities/${editingActivity.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update activity');

      toast.success(t('activities.updateSuccess'));
      setEditingActivity(null);
      await loadActivities();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleComplete = async (activityId: string) => {
    try {
      const response = await fetch(`/api/activities/${activityId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'complete' }),
      });

      if (!response.ok) throw new Error('Failed to complete activity');

      toast.success(t('activities.completeSuccess'));
      await loadActivities();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleDelete = async () => {
    if (!deletingActivity) return;

    try {
      const response = await fetch(`/api/activities/${deletingActivity.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete activity');

      toast.success(t('activities.deleteSuccess'));
      setDeletingActivity(null);
      await loadActivities();
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('activities.title')}</h1>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('activities.createActivity')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder={t('activities.searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <Select
          value={typeFilter}
          onValueChange={(value) => {
            setTypeFilter(value as ActivityType | 'all');
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('activities.filters.allTypes')}</SelectItem>
            <SelectItem value="call">{t('activities.types.call')}</SelectItem>
            <SelectItem value="email">{t('activities.types.email')}</SelectItem>
            <SelectItem value="meeting">{t('activities.types.meeting')}</SelectItem>
            <SelectItem value="task">{t('activities.types.task')}</SelectItem>
            <SelectItem value="note">{t('activities.types.note')}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as 'all' | 'pending' | 'completed');
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('activities.filters.allStatuses')}</SelectItem>
            <SelectItem value="pending">{t('activities.statuses.pending')}</SelectItem>
            <SelectItem value="completed">{t('activities.statuses.completed')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-start sm:justify-end">
        <Button variant={overdueOnly ? 'default' : 'outline'} onClick={() => setOverdueOnly((v) => !v)}>
          {t('activities.filters.overdueOnly')}
        </Button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : activities.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card/70 p-8 text-center">
          <p className="text-lg font-medium">{t('activities.noActivities')}</p>
          <p className="text-sm text-muted-foreground mt-2">{t('activities.noActivitiesDescription')}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/75 shadow-sm">
          <table className="w-full min-w-[700px]">
            <thead className="bg-muted/70">
              <tr>
                <th className="p-3 text-left font-medium md:p-4">{t('activities.fields.subject')}</th>
                <th className="hidden p-3 text-left font-medium sm:table-cell sm:p-4">{t('activities.fields.type')}</th>
                <th className="hidden p-3 text-left font-medium lg:table-cell lg:p-4">{t('activities.fields.assignedTo')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('activities.fields.dueAt')}</th>
                <th className="p-3 text-left font-medium md:p-4">{t('activities.fields.status')}</th>
                <th className="p-3 text-right font-medium md:p-4">{t('activities.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((activity) => {
                const ownerName = owners.find((owner) => owner.user_id === activity.assigned_to)?.full_name || '-';
                const overdue = !activity.completed_at && activity.due_at && new Date(activity.due_at).getTime() < Date.now();

                return (
                  <tr key={activity.id} className="border-t border-border/70 hover:bg-muted/45">
                    <td className="p-3 font-medium md:p-4">{activity.subject}</td>
                    <td className="hidden p-3 text-muted-foreground sm:table-cell sm:p-4">{t(`activities.types.${activity.type}`)}</td>
                    <td className="hidden p-3 text-muted-foreground lg:table-cell lg:p-4">{ownerName}</td>
                    <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">
                      {activity.due_at ? formatDate(activity.due_at, 'long') : '-'}
                    </td>
                    <td className="p-3 md:p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        activity.completed_at
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : overdue
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}>
                        {activity.completed_at
                          ? t('activities.statuses.completed')
                          : overdue
                            ? t('activities.statuses.overdue')
                            : t('activities.statuses.pending')}
                      </span>
                    </td>
                    <td className="p-3 md:p-4">
                      <div className="flex items-center justify-end gap-2">
                        {!activity.completed_at && (
                          <Button variant="ghost" size="sm" onClick={() => void handleComplete(activity.id)}>
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setEditingActivity(activity)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeletingActivity(activity)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {t('activities.pagination.page')} {page} {t('activities.pagination.of')} {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
              {t('activities.pagination.previous')}
            </Button>
            <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              {t('activities.pagination.next')}
            </Button>
          </div>
        </div>
      )}

      <ActivityFormDialog
        open={showCreateDialog || !!editingActivity}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditingActivity(null);
          }
        }}
        onSubmit={editingActivity ? handleUpdate : handleCreate}
        initialData={editingActivity}
        mode={editingActivity ? 'edit' : 'create'}
        owners={owners}
        relatedOptions={relatedOptions}
      />

      <AlertDialog open={!!deletingActivity} onOpenChange={(open) => !open && setDeletingActivity(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('activities.deleteActivity')}</AlertDialogTitle>
            <AlertDialogDescription>{t('activities.deleteConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleDelete()}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
