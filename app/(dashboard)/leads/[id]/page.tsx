'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2, RefreshCw } from 'lucide-react';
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
import { LeadFormDialog } from '@/components/crm/lead-form-dialog';
import { Timeline } from '@/components/crm/timeline';
import { toast } from 'sonner';
import type { Lead } from '@/types/crm/leads';
import { formatDate } from '@/lib/utils';

interface LeadDetailApiResponse extends Lead {
  currentUserRole?: 'admin' | 'member';
}

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { t } = useI18n();
  const [lead, setLead] = useState<Lead | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'member'>('member');
  const [loading, setLoading] = useState(true);
  const [converting, setConverting] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const loadLead = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/leads/${resolvedParams.id}`);
      if (!response.ok) throw new Error('Failed to load lead');

      const data = (await response.json()) as LeadDetailApiResponse;
      setLead(data);
      setCurrentUserRole(data.currentUserRole ?? 'member');
    } catch {
      toast.error(t('common.error'));
      router.push('/leads');
    } finally {
      setLoading(false);
    }
  }, [resolvedParams.id, router, t]);

  useEffect(() => {
    void loadLead();
  }, [loadLead]);

  const handleUpdate = async (data: Partial<Lead>) => {
    try {
      const response = await fetch(`/api/leads/${resolvedParams.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update lead');

      toast.success(t('leads.updateSuccess'));
      setShowEditDialog(false);
      await loadLead();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/leads/${resolvedParams.id}`, {
        method: 'DELETE',
      });

      if (response.status === 403) {
        toast.error(t('leads.deleteForbidden'));
        return;
      }

      if (!response.ok) throw new Error('Failed to delete lead');

      toast.success(t('leads.deleteSuccess'));
      router.push('/leads');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleConvert = async () => {
    try {
      setConverting(true);
      const response = await fetch(`/api/leads/${resolvedParams.id}/convert`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to convert lead');

      const data = (await response.json()) as { accountId: string };
      toast.success(t('leads.convertSuccess'));
      router.push(`/accounts/${data.accountId}`);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">
        {t('common.loading')}
      </div>
    );
  }

  if (!lead) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push('/leads')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-semibold">{lead.name}</h1>
            <p className="text-muted-foreground">{lead.company_name || t('leads.leadDetails')}</p>
          </div>
        </div>

        <div className="flex gap-2">
          {lead.status !== 'converted' && (
            <Button onClick={() => void handleConvert()} disabled={converting}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {converting ? t('common.loading') : t('leads.convertLead')}
            </Button>
          )}
          <Button variant="outline" onClick={() => setShowEditDialog(true)}>
            <Edit className="h-4 w-4 mr-2" />
            {t('common.edit')}
          </Button>
          {currentUserRole === 'admin' && (
            <Button variant="outline" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="h-4 w-4 mr-2" />
              {t('common.delete')}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('leads.leadDetails')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('leads.fields.name')}</p>
              <p className="text-base">{lead.name}</p>
            </div>

            {lead.company_name && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('leads.fields.companyName')}</p>
                <p className="text-base">{lead.company_name}</p>
              </div>
            )}

            {lead.email && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('leads.fields.email')}</p>
                <p className="text-base">{lead.email}</p>
              </div>
            )}

            {lead.phone && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('leads.fields.phone')}</p>
                <p className="text-base">{lead.phone}</p>
              </div>
            )}

            <div>
              <p className="text-sm font-medium text-muted-foreground">{t('leads.fields.status')}</p>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                  lead.status === 'converted'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : lead.status === 'qualified'
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : lead.status === 'contacted'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : lead.status === 'unqualified'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-muted text-muted-foreground'
                }`}
              >
                {t(`leads.statuses.${lead.status}`)}
              </span>
            </div>

            {lead.source && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('leads.fields.source')}</p>
                <p className="text-base">{t(`leads.sources.${lead.source}`)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('leads.fields.notes')}</CardTitle>
          </CardHeader>
          <CardContent>
            {lead.notes ? (
              <p className="text-base whitespace-pre-wrap">{lead.notes}</p>
            ) : (
              <p className="text-muted-foreground">{t('common.optional')}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">{t('leads.fields.createdAt')}</p>
              <p className="font-medium">{formatDate(lead.created_at, 'long')}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{t('leads.fields.updatedAt')}</p>
              <p className="font-medium">{formatDate(lead.updated_at, 'long')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Timeline relatedType="lead" relatedId={lead.id} />

      <LeadFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSubmit={handleUpdate}
        initialData={lead}
        mode="edit"
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('leads.deleteLead')}</AlertDialogTitle>
            <AlertDialogDescription>{t('leads.deleteConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
