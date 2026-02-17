'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Activity } from '@/types/crm/activities';

interface OverdueResponse {
  count: number;
  items: Activity[];
}

interface KpisResponse {
  as_of: string;
  open_pipeline_value_by_currency: Record<string, number>;
  deals_closing_this_month: number;
  overdue_activities: number;
  lead_conversion_rate_30d: number;
  win_rate_30d: number;
}

export default function DashboardPage() {
  const { t } = useI18n();
  const [overdue, setOverdue] = useState<OverdueResponse>({ count: 0, items: [] });
  const [kpis, setKpis] = useState<KpisResponse | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [overdueRes, kpisRes] = await Promise.all([
          fetch('/api/dashboard/overdue'),
          fetch('/api/dashboard/kpis'),
        ]);

        if (overdueRes.ok) {
          const overdueData = (await overdueRes.json()) as OverdueResponse;
          setOverdue(overdueData);
        }

        if (kpisRes.ok) {
          const kpiData = (await kpisRes.json()) as KpisResponse;
          setKpis(kpiData);
        }
      } catch {
        // non-blocking
      }
    };

    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground">{t('dashboard.welcome')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t('dashboard.kpis.totalPipelineValue')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {(kpis && Object.keys(kpis.open_pipeline_value_by_currency).length > 0) ? (
              Object.entries(kpis.open_pipeline_value_by_currency).map(([currency, value]) => (
                <p key={currency} className="text-sm font-medium">{formatCurrency(value, currency)}</p>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">-</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t('dashboard.kpis.dealsClosingThisMonth')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpis?.deals_closing_this_month ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t('dashboard.kpis.overdueActivities')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpis?.overdue_activities ?? overdue.count}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t('dashboard.kpis.leadConversionRate30d')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpis?.lead_conversion_rate_30d ?? 0}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{t('dashboard.kpis.winRate30d')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpis?.win_rate_30d ?? 0}%</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>{t('dashboard.overdueActivities')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-3xl font-bold">{overdue.count}</div>
          {overdue.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('dashboard.nothingOverdue')}</p>
          ) : (
            <div className="space-y-2">
              {overdue.items.map((item) => (
                <div key={item.id} className="rounded-lg border border-border/80 bg-background/70 p-3">
                  <p className="font-medium text-sm">{item.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.due_at ? formatDate(item.due_at, 'long') : '-'}
                  </p>
                </div>
              ))}
            </div>
          )}
          <Link href="/activities?overdue=true" className="text-sm underline underline-offset-4">
            {t('dashboard.viewAllOverdue')}
          </Link>
          <p className="text-xs text-muted-foreground">
            {t('dashboard.kpis.asOf')}: {kpis?.as_of ? formatDate(kpis.as_of, 'long') : formatDate(new Date(), 'long')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
