'use client';

import { use, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { Deal } from '@/types/crm/deals';
import type { Account } from '@/types/crm/accounts';
import { formatCurrency } from '@/lib/utils';
import { Timeline } from '@/components/crm/timeline';

export default function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { t } = useI18n();
  const [deal, setDeal] = useState<Deal | null>(null);
  const [accountName, setAccountName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const loadDeal = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/deals/${resolvedParams.id}`);
      if (!response.ok) throw new Error('Failed to load deal');

      const data = (await response.json()) as Deal;
      setDeal(data);

      if (data.account_id) {
        const accountsResponse = await fetch('/api/accounts?page=1&pageSize=500');
        if (accountsResponse.ok) {
          const accountsData = (await accountsResponse.json()) as { data: Account[] };
          setAccountName(accountsData.data.find((account) => account.id === data.account_id)?.name || '');
        }
      }
    } catch {
      toast.error(t('common.error'));
      router.push('/deals');
    } finally {
      setLoading(false);
    }
  }, [resolvedParams.id, router, t]);

  useEffect(() => {
    void loadDeal();
  }, [loadDeal]);

  const handleWonLost = async (action: 'won' | 'lost') => {
    try {
      const response = await fetch(`/api/deals/${resolvedParams.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) throw new Error('Failed to update deal status');

      toast.success(action === 'won' ? t('deals.markWonSuccess') : t('deals.markLostSuccess'));
      await loadDeal();
    } catch {
      toast.error(t('common.error'));
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>;
  }

  if (!deal) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push('/deals')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-semibold">{deal.title}</h1>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void handleWonLost('won')}>
            {t('deals.markWon')}
          </Button>
          <Button variant="outline" onClick={() => void handleWonLost('lost')}>
            {t('deals.markLost')}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('deals.dealDetails')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{t('deals.fields.account')}</p>
            <p>{accountName || t('deals.noAccount')}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('deals.fields.value')}</p>
            <p>{formatCurrency(Number(deal.value || 0), deal.currency)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('deals.fields.expectedCloseDate')}</p>
            <p>{deal.expected_close_date || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('deals.fields.probability')}</p>
            <p>{deal.probability ?? '-'}{deal.probability != null ? '%' : ''}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('deals.fields.status')}</p>
            <p>
              {deal.won_at
                ? t('deals.statuses.won')
                : deal.lost_at
                  ? t('deals.statuses.lost')
                  : t('deals.statuses.open')}
            </p>
          </div>
        </CardContent>
      </Card>

      <Timeline relatedType="deal" relatedId={deal.id} />
    </div>
  );
}
