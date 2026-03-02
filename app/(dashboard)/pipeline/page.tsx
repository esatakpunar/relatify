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
import { CalendarClock, CircleDashed, GripVertical, Target } from 'lucide-react';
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
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);

  const accountNameById = useMemo(() => new Map(accounts.map((account) => [account.id, account.name])), [accounts]);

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

  const stageById = useMemo(() => new Map(stages.map((stage) => [stage.id, stage])), [stages]);

  const summary = useMemo(() => {
    let openCount = 0;
    let wonCount = 0;
    let lostCount = 0;
    const openTotalsByCurrency: Record<string, number> = {};

    for (const deal of deals) {
      const stage = stageById.get(deal.stage_id);
      const stageType = stage?.type || 'open';

      if (stageType === 'won') {
        wonCount += 1;
      } else if (stageType === 'lost') {
        lostCount += 1;
      } else {
        openCount += 1;
        openTotalsByCurrency[deal.currency] = (openTotalsByCurrency[deal.currency] || 0) + Number(deal.value || 0);
      }
    }

    return {
      total: deals.length,
      openCount,
      wonCount,
      lostCount,
      openTotalsByCurrency,
    };
  }, [deals, stageById]);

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
    <div className="space-y-5">
      <div className="rounded-2xl border border-border/70 bg-card/90 p-4 shadow-sm backdrop-blur-sm md:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{t('pipelines.title')}</h1>
            <p className="text-sm text-muted-foreground">
              {summary.total} {t('deals.items')} • {stages.length} stage
            </p>
          </div>
          <div className="flex w-full items-center gap-2 md:w-auto">
            <Select
              value={selectedPipelineId}
              onValueChange={(value) => {
                setSelectedPipelineId(value);
                void loadPipelineView(value);
              }}
            >
              <SelectTrigger className="h-10 min-w-0 flex-1 md:w-[280px] md:flex-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pipelines.map((pipeline) => (
                  <SelectItem key={pipeline.id} value={pipeline.id}>{pipeline.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="h-10 px-4" onClick={() => setShowCreateDealDialog(true)}>
              {t('deals.createDeal')}
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
          <SummaryPill label={t('deals.statuses.open')} value={String(summary.openCount)} tone="open" />
          <SummaryPill label={t('deals.statuses.won')} value={String(summary.wonCount)} tone="won" />
          <SummaryPill label={t('deals.statuses.lost')} value={String(summary.lostCount)} tone="lost" />
          <SummaryPill
            label="Open Value"
            value={
              Object.entries(summary.openTotalsByCurrency).length === 0
                ? '-'
                : Object.entries(summary.openTotalsByCurrency)
                    .map(([currency, total]) => formatCurrency(total, currency))
                    .join(' • ')
            }
            tone="neutral"
          />
        </div>
      </div>

      <DndContext onDragEnd={(event) => void handleDragEnd(event)}>
        <div className="overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex min-w-max items-start gap-4">
            {stages.map((stage) => {
              const stageDeals = dealsByStage[stage.id] || [];
              const totals = stageTotals[stage.id] || {};

              return (
                <DroppableStageColumn key={stage.id} stageId={stage.id}>
                  <div className="rounded-t-2xl border-b border-border/70 bg-muted/35 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold leading-tight">{stage.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {stageDeals.length} {t('deals.items')}
                        </p>
                      </div>
                      <StageTypeBadge type={stage.type} label={t(`deals.statuses.${stage.type}`)} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {Object.entries(totals).map(([currency, total]) => (
                        <span
                          key={currency}
                          className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          {formatCurrency(total, currency)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 p-2.5">
                    {stageDeals.length === 0 ? (
                      <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-border/80 bg-background/55 px-3 text-center text-xs text-muted-foreground">
                        {t('deals.noDeals')}
                      </div>
                    ) : (
                      stageDeals.map((deal) => (
                        <DraggableDealCard key={deal.id} dealId={deal.id} onClick={() => setEditingDeal(deal)}>
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-2 text-sm font-semibold leading-5 text-foreground">{deal.title}</p>
                          </div>
                          <p className="mt-2 text-base font-semibold tracking-tight text-foreground">
                            {formatCurrency(Number(deal.value || 0), deal.currency)}
                          </p>
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Target className="h-3.5 w-3.5" />
                              <span>{accountNameById.get(deal.account_id || '') || t('deals.noAccount')}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <CalendarClock className="h-3.5 w-3.5" />
                              <span>{deal.expected_close_date || '-'}</span>
                            </div>
                          </div>
                        </DraggableDealCard>
                      ))
                    )}
                  </div>
                </DroppableStageColumn>
              );
            })}
          </div>
        </div>
      </DndContext>

      <DealFormDialog
        open={showCreateDealDialog || !!editingDeal}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDealDialog(false);
            setEditingDeal(null);
          }
        }}
        onSubmit={editingDeal ? handleUpdateDeal : handleCreateDeal}
        initialData={editingDeal}
        mode={editingDeal ? 'edit' : 'create'}
        accounts={accounts}
        pipelines={pipelines.map((pipeline) => ({ ...pipeline, stages: stages.filter((stage) => stage.pipeline_id === pipeline.id) }))}
      />
    </div>
  );
}

function SummaryPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'open' | 'won' | 'lost' | 'neutral';
}) {
  return (
    <div
      className={
        tone === 'open'
          ? 'rounded-xl border border-border/70 bg-background/70 px-3 py-2'
          : tone === 'won'
            ? 'rounded-xl border border-emerald-300/35 bg-emerald-500/10 px-3 py-2 dark:border-emerald-400/25 dark:bg-emerald-400/10'
            : tone === 'lost'
              ? 'rounded-xl border border-rose-300/35 bg-rose-500/10 px-3 py-2 dark:border-rose-400/25 dark:bg-rose-400/10'
              : 'rounded-xl border border-border/70 bg-muted/45 px-3 py-2'
      }
    >
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function StageTypeBadge({ type, label }: { type: PipelineStage['type']; label: string }) {
  return (
    <span
      className={
        type === 'won'
          ? 'inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300'
          : type === 'lost'
            ? 'inline-flex items-center gap-1 rounded-full border border-rose-300/35 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300'
            : 'inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/75 px-2 py-0.5 text-[11px] font-medium text-muted-foreground'
      }
    >
      <CircleDashed className="h-3 w-3" />
      {label}
    </span>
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
    <section
      ref={setNodeRef}
      className={`w-[300px] min-h-[510px] rounded-2xl border border-border/75 bg-card/95 shadow-sm transition-all ${isOver ? 'border-primary/60 bg-primary/[0.07] shadow-[0_0_0_2px_color-mix(in_oklch,var(--primary)_20%,transparent)]' : ''}`}
    >
      {children}
    </section>
  );
}

function DraggableDealCard({
  dealId,
  children,
  onClick,
}: {
  dealId: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `deal-${dealId}`,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
      }}
      onClick={onClick}
      className={`relative w-full cursor-pointer rounded-xl border border-border/80 bg-background/85 p-3 pr-9 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:bg-muted/55 hover:shadow-md ${isDragging ? 'z-20 opacity-75 shadow-lg' : ''}`}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick?.();
        }
      }}
    >
      <button
        type="button"
        className="absolute right-2.5 top-2.5 cursor-grab rounded-md p-1 text-muted-foreground/80 hover:bg-muted active:cursor-grabbing"
        onClick={(event) => event.stopPropagation()}
        aria-label="Drag deal"
        {...listeners}
        {...attributes}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      {children}
    </div>
  );
}
