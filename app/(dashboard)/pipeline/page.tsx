'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import type { Deal } from '@/types/crm/deals';
import type { Pipeline, PipelineStage } from '@/types/crm/pipelines';
import type { Account } from '@/types/crm/accounts';
import { formatCurrency } from '@/lib/utils';
import {
  DndContext,
  DragEndEvent,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { DealFormDialog } from '@/components/crm/deal-form-dialog';

interface PipelineViewResponse {
  pipelines: Pipeline[];
  selectedPipeline: { id: string; name: string; is_default: boolean; stages: PipelineStage[] } | null;
  stages: PipelineStage[];
  deals: Deal[];
  accounts: Account[];
}

export default function PipelinePage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>('');
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showCreateDealDialog, setShowCreateDealDialog] = useState(false);

  const loadPipelineView = useCallback(async (pipelineId?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (pipelineId) params.set('pipeline_id', pipelineId);

      const response = await fetch(`/api/pipeline-view?${params}`);
      if (!response.ok) throw new Error('Failed to load pipeline view');

      const data = (await response.json()) as PipelineViewResponse;
      setPipelines(data.pipelines || []);
      setStages(data.stages || []);
      setDeals(data.deals || []);
      setAccounts(data.accounts || []);
      setSelectedPipelineId(data.selectedPipeline?.id || '');
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadPipelineView();
  }, [loadPipelineView]);

  const dealsByStage = useMemo(() => {
    const grouped: Record<string, Deal[]> = {};

    for (const stage of stages) {
      grouped[stage.id] = [];
    }

    for (const deal of deals) {
      if (!grouped[deal.stage_id]) grouped[deal.stage_id] = [];
      grouped[deal.stage_id].push(deal);
    }

    return grouped;
  }, [deals, stages]);

  const stageTotals = useMemo(() => {
    const totals: Record<string, Record<string, number>> = {};

    for (const stage of stages) {
      totals[stage.id] = {};
      for (const deal of dealsByStage[stage.id] || []) {
        totals[stage.id][deal.currency] = (totals[stage.id][deal.currency] || 0) + Number(deal.value || 0);
      }
    }

    return totals;
  }, [dealsByStage, stages]);

  const moveDeal = async (dealId: string, targetStageId: string) => {
    const movingDeal = deals.find((deal) => deal.id === dealId);
    if (!movingDeal || movingDeal.stage_id === targetStageId) return;

    setDeals((prev) => prev.map((deal) => (deal.id === dealId ? { ...deal, stage_id: targetStageId } : deal)));

    try {
      const response = await fetch(`/api/deals/${dealId}/stage`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage_id: targetStageId }),
      });

      if (!response.ok) throw new Error('Failed to move deal');
    } catch {
      toast.error(t('common.error'));
      setDeals((prev) => prev.map((deal) => (deal.id === dealId ? movingDeal : deal)));
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const activeId = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;
    if (!overId) return;

    const dealId = activeId.replace('deal-', '');
    const targetStageId = overId.startsWith('stage-') ? overId.replace('stage-', '') : null;
    if (!targetStageId) return;
    await moveDeal(dealId, targetStageId);
  };

  const handleCreateDeal = async (data: Partial<Deal>) => {
    try {
      const response = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create deal');

      toast.success(t('deals.createSuccess'));
      await loadPipelineView(selectedPipelineId);
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{t('pipelines.title')}</h1>
        <div className="flex items-center gap-3">
          <Select
            value={selectedPipelineId}
            onValueChange={(value) => {
              setSelectedPipelineId(value);
              void loadPipelineView(value);
            }}
          >
            <SelectTrigger className="w-[260px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pipelines.map((pipeline) => (
                <SelectItem key={pipeline.id} value={pipeline.id}>{pipeline.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={() => setShowCreateDealDialog(true)}>{t('deals.createDeal')}</Button>
        </div>
      </div>

      <DndContext onDragEnd={(event) => void handleDragEnd(event)}>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {stages.map((stage) => {
            const stageDeals = dealsByStage[stage.id] || [];
            const totals = stageTotals[stage.id] || {};

            return (
              <DroppableStageColumn key={stage.id} stageId={stage.id}>
                <div className="rounded-t-xl border-b border-border/80 bg-muted/30 p-4">
                  <p className="font-semibold">{stage.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {stageDeals.length} {t('deals.items')}
                  </p>
                  <div className="mt-2 space-y-1">
                    {Object.entries(totals).map(([currency, total]) => (
                      <p key={currency} className="text-xs text-muted-foreground">
                        {formatCurrency(total, currency)}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 p-3">
                  {stageDeals.map((deal) => {
                    const accountName = accounts.find((account) => account.id === deal.account_id)?.name;

                    return (
                      <DraggableDealCard key={deal.id} dealId={deal.id}>
                        <p className="font-medium text-sm">{deal.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatCurrency(Number(deal.value || 0), deal.currency)}
                        </p>
                        <p className="text-xs text-muted-foreground">{accountName || t('deals.noAccount')}</p>
                      </DraggableDealCard>
                    );
                  })}
                </div>
              </DroppableStageColumn>
            );
          })}
        </div>
      </DndContext>

      <DealFormDialog
        open={showCreateDealDialog}
        onOpenChange={setShowCreateDealDialog}
        onSubmit={handleCreateDeal}
        mode="create"
        accounts={accounts}
        pipelines={pipelines.map((pipeline) => ({ ...pipeline, stages: stages.filter((stage) => stage.pipeline_id === pipeline.id) }))}
      />
    </div>
  );
}

function DroppableStageColumn({
  stageId,
  children,
}: {
  stageId: string;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `stage-${stageId}` });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[420px] rounded-xl border border-border/80 bg-card/90 shadow-sm transition-colors ${isOver ? 'ring-2 ring-primary/40' : ''}`}
    >
      {children}
    </div>
  );
}

function DraggableDealCard({
  dealId,
  children,
}: {
  dealId: string;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `deal-${dealId}`,
  });

  return (
    <button
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
      }}
      className={`w-full rounded-lg border border-border/80 bg-background/80 p-3 text-left transition-colors hover:bg-muted/55 ${isDragging ? 'opacity-70' : ''}`}
      {...listeners}
      {...attributes}
    >
      {children}
    </button>
  );
}
