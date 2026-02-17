'use client';

import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Deal } from '@/types/crm/deals';
import type { Account } from '@/types/crm/accounts';
import type { PipelineWithStages } from '@/types/crm/pipelines';

interface DealFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Partial<Deal>) => Promise<void>;
  initialData?: Deal | null;
  mode: 'create' | 'edit';
  accounts: Account[];
  pipelines: PipelineWithStages[];
}

const currencies = ['USD', 'EUR', 'GBP', 'TRY'] as const;

export function DealFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  mode,
  accounts,
  pipelines,
}: DealFormDialogProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    account_id: 'none',
    value: '0',
    currency: 'USD',
    pipeline_id: '',
    stage_id: '',
    expected_close_date: '',
    probability: '',
  });

  useEffect(() => {
    const defaultPipeline = pipelines.find((pipeline) => pipeline.is_default) || pipelines[0];
    const defaultStage = defaultPipeline?.stages.find((stage) => stage.type === 'open') || defaultPipeline?.stages[0];

    if (initialData) {
      setFormData({
        title: initialData.title,
        account_id: initialData.account_id || 'none',
        value: String(initialData.value || 0),
        currency: initialData.currency,
        pipeline_id: initialData.pipeline_id,
        stage_id: initialData.stage_id,
        expected_close_date: initialData.expected_close_date || '',
        probability: initialData.probability != null ? String(initialData.probability) : '',
      });
      return;
    }

    setFormData({
      title: '',
      account_id: 'none',
      value: '0',
      currency: 'USD',
      pipeline_id: defaultPipeline?.id || '',
      stage_id: defaultStage?.id || '',
      expected_close_date: '',
      probability: '',
    });
  }, [initialData, open, pipelines]);

  const selectedStages = useMemo(() => {
    return pipelines.find((pipeline) => pipeline.id === formData.pipeline_id)?.stages || [];
  }, [formData.pipeline_id, pipelines]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        title: formData.title,
        account_id: formData.account_id === 'none' ? null : formData.account_id,
        value: Number(formData.value || 0),
        currency: formData.currency as Deal['currency'],
        pipeline_id: formData.pipeline_id,
        stage_id: formData.stage_id,
        expected_close_date: formData.expected_close_date || null,
        probability: formData.probability ? Number(formData.probability) : null,
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? t('deals.createDeal') : t('deals.editDeal')}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">{t('deals.fields.title')} *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('deals.fields.account')}</Label>
              <Select
                value={formData.account_id}
                onValueChange={(value) => setFormData({ ...formData, account_id: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('deals.noAccount')}</SelectItem>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>{account.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('deals.fields.currency')}</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => setFormData({ ...formData, currency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {t(`currencies.${currency}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="value">{t('deals.fields.value')}</Label>
              <Input
                id="value"
                type="number"
                min="0"
                step="0.01"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="probability">{t('deals.fields.probability')}</Label>
              <Input
                id="probability"
                type="number"
                min="0"
                max="100"
                value={formData.probability}
                onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('deals.fields.pipeline')}</Label>
              <Select
                value={formData.pipeline_id}
                onValueChange={(value) => {
                  const stages = pipelines.find((pipeline) => pipeline.id === value)?.stages || [];
                  const firstStage = stages[0];
                  setFormData({
                    ...formData,
                    pipeline_id: value,
                    stage_id: firstStage?.id || '',
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pipelines.map((pipeline) => (
                    <SelectItem key={pipeline.id} value={pipeline.id}>{pipeline.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('deals.fields.stage')}</Label>
              <Select
                value={formData.stage_id}
                onValueChange={(value) => setFormData({ ...formData, stage_id: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {selectedStages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>{stage.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expected_close_date">{t('deals.fields.expectedCloseDate')}</Label>
            <Input
              id="expected_close_date"
              type="date"
              value={formData.expected_close_date}
              onChange={(e) => setFormData({ ...formData, expected_close_date: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? t('common.loading') : t('common.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
