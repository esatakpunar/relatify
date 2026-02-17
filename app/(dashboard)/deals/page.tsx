'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { DealFormDialog } from '@/components/crm/deal-form-dialog';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Deal } from '@/types/crm/deals';
import type { Account } from '@/types/crm/accounts';
import type { PipelineWithStages, Pipeline, PipelineStage } from '@/types/crm/pipelines';
import { formatCurrency } from '@/lib/utils';

interface DealsApiResponse {
  data: Deal[];
  totalPages: number;
  pipelines: Pipeline[];
  accounts: Account[];
}

export default function DealsPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [pipelines, setPipelines] = useState<PipelineWithStages[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [deletingDeal, setDeletingDeal] = useState<Deal | null>(null);

  const loadDeals = useCallback(async () => {
    try {
      setLoading(true);

      const [dealsResponse, pipelineViewResponse] = await Promise.all([
        fetch(`/api/deals?page=${page}&pageSize=50&search=${encodeURIComponent(search)}`),
        fetch('/api/pipeline-view'),
      ]);

      if (!dealsResponse.ok || !pipelineViewResponse.ok) {
        throw new Error('Failed to load deals');
      }

      const dealsData = (await dealsResponse.json()) as DealsApiResponse;
      const pipelineView = (await pipelineViewResponse.json()) as {
        pipelines: Pipeline[];
        stages: PipelineStage[];
      };

      setDeals(dealsData.data || []);
      setAccounts(dealsData.accounts || []);
      setTotalPages(dealsData.totalPages || 1);

      const mergedPipelines: PipelineWithStages[] = (pipelineView.pipelines || []).map((pipeline) => ({
        ...pipeline,
        stages: (pipelineView.stages || [])
          .filter((stage) => stage.pipeline_id === pipeline.id)
          .sort((a, b) => a.position - b.position),
      }));

      setPipelines(mergedPipelines);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [page, search, t]);

  useEffect(() => {
    void loadDeals();
  }, [loadDeals]);

  const handleCreateDeal = async (data: Partial<Deal>) => {
    try {
      const response = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create deal');

      toast.success(t('deals.createSuccess'));
      await loadDeals();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleUpdateDeal = async (data: Partial<Deal>) => {
    if (!editingDeal) return;

    try {
      const response = await fetch(`/api/deals/${editingDeal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update deal');

      toast.success(t('deals.updateSuccess'));
      setEditingDeal(null);
      await loadDeals();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleDeleteDeal = async () => {
    if (!deletingDeal) return;

    try {
      const response = await fetch(`/api/deals/${deletingDeal.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete deal');

      toast.success(t('deals.deleteSuccess'));
      setDeletingDeal(null);
      await loadDeals();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const stageNameById = new Map(
    pipelines.flatMap((pipeline) => pipeline.stages.map((stage) => [stage.id, stage.name] as const))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('deals.title')}</h1>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('deals.createDeal')}
        </Button>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('deals.searchPlaceholder')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : deals.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card/70 p-8 text-center">
          <p className="text-lg font-medium">{t('deals.noDeals')}</p>
          <p className="text-sm text-muted-foreground mt-2">{t('deals.noDealsDescription')}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/75 shadow-sm">
          <table className="w-full min-w-[620px]">
            <thead className="bg-muted/70">
              <tr>
                <th className="p-3 text-left font-medium md:p-4">{t('deals.fields.title')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('deals.fields.account')}</th>
                <th className="p-3 text-left font-medium md:p-4">{t('deals.fields.value')}</th>
                <th className="hidden p-3 text-left font-medium sm:table-cell sm:p-4">{t('deals.fields.stage')}</th>
                <th className="p-3 text-right font-medium md:p-4">{t('deals.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {deals.map((deal) => (
                <tr key={deal.id} className="border-t border-border/70 hover:bg-muted/45">
                  <td className="p-3 font-medium md:p-4">{deal.title}</td>
                  <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">
                    {accounts.find((account) => account.id === deal.account_id)?.name || t('deals.noAccount')}
                  </td>
                  <td className="p-3 text-muted-foreground md:p-4">{formatCurrency(Number(deal.value || 0), deal.currency)}</td>
                  <td className="hidden p-3 text-muted-foreground sm:table-cell sm:p-4">{stageNameById.get(deal.stage_id) || '-'}</td>
                  <td className="p-3 md:p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => router.push(`/deals/${deal.id}`)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setEditingDeal(deal)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeletingDeal(deal)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {t('deals.pagination.page')} {page} {t('deals.pagination.of')} {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
              {t('deals.pagination.previous')}
            </Button>
            <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              {t('deals.pagination.next')}
            </Button>
          </div>
        </div>
      )}

      <DealFormDialog
        open={showCreateDialog || !!editingDeal}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditingDeal(null);
          }
        }}
        onSubmit={editingDeal ? handleUpdateDeal : handleCreateDeal}
        initialData={editingDeal}
        mode={editingDeal ? 'edit' : 'create'}
        accounts={accounts}
        pipelines={pipelines}
      />

      <AlertDialog open={!!deletingDeal} onOpenChange={(open) => !open && setDeletingDeal(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deals.deleteDeal')}</AlertDialogTitle>
            <AlertDialogDescription>{t('deals.deleteConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDeal}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
