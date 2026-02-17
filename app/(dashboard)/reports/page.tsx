'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/store';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface Pipeline {
  id: string;
  name: string;
  is_default: boolean;
}

interface ReportsResponse {
  range: { from: string; to: string };
  pipelines: Pipeline[];
  selectedPipelineId: string | null;
  pipelineByStage: Array<{
    stage_id: string;
    stage_name: string;
    stage_type: 'open' | 'won' | 'lost';
    deal_count: number;
    values_by_currency: Record<string, number>;
  }>;
  ownerPerformance: Array<{
    owner_id: string | null;
    owner_name: string;
    won: number;
    lost: number;
    win_rate: number;
    avg_days_to_close: number;
  }>;
  wonLostTrend: Array<{
    period: string;
    won_count: number;
    lost_count: number;
    won_value: number;
    lost_value: number;
  }>;
  leadConversion: {
    total_leads: number;
    converted_leads: number;
    conversion_rate: number;
  };
  dealsByExpectedClose: Array<{
    id: string;
    title: string;
    expected_close_date: string;
    value: number;
    currency: string;
  }>;
}

export default function ReportsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState('30');
  const [groupBy, setGroupBy] = useState<'week' | 'month'>('week');
  const [pipelineId, setPipelineId] = useState<string>('');
  const [data, setData] = useState<ReportsResponse | null>(null);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        days,
        groupBy,
      });
      if (pipelineId) params.set('pipeline_id', pipelineId);

      const response = await fetch(`/api/reports?${params}`);
      if (!response.ok) throw new Error('Failed to fetch reports');

      const result = (await response.json()) as ReportsResponse;
      setData(result);
      if (!pipelineId && result.selectedPipelineId) {
        setPipelineId(result.selectedPipelineId);
      }
    } catch {
      // keep silent, page-level empty state will show
    } finally {
      setLoading(false);
    }
  }, [days, groupBy, pipelineId]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const stageChartData = useMemo(() => {
    return (data?.pipelineByStage || []).map((row) => ({
      stage: row.stage_name,
      deals: row.deal_count,
      total: Object.values(row.values_by_currency).reduce((sum, value) => sum + value, 0),
    }));
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{t('reports.title')}</h1>
        <div className="flex gap-3">
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7">{t('reports.ranges.last7')}</SelectItem>
              <SelectItem value="30">{t('reports.ranges.last30')}</SelectItem>
              <SelectItem value="90">{t('reports.ranges.last90')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={groupBy} onValueChange={(v) => setGroupBy(v as 'week' | 'month')}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="week">{t('reports.groupBy.week')}</SelectItem>
              <SelectItem value="month">{t('reports.groupBy.month')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={pipelineId || 'none'} onValueChange={(v) => setPipelineId(v === 'none' ? '' : v)}>
            <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t('reports.allPipelines')}</SelectItem>
              {(data?.pipelines || []).map((pipeline) => (
                <SelectItem key={pipeline.id} value={pipeline.id}>{pipeline.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : !data ? (
        <div className="text-sm text-muted-foreground">{t('common.error')}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-sm">{t('reports.leadConversionRate')}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{data.leadConversion.conversion_rate}%</p>
                <p className="text-xs text-muted-foreground">
                  {data.leadConversion.converted_leads}/{data.leadConversion.total_leads}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">{t('reports.wonLostTrend')}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{data.wonLostTrend.reduce((s, i) => s + i.won_count, 0)}</p>
                <p className="text-xs text-muted-foreground">{t('reports.wonDealsCount')}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">{t('reports.expectedCloseDeals')}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{data.dealsByExpectedClose.length}</p>
                <p className="text-xs text-muted-foreground">{t('reports.inSelectedRange')}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t('reports.pipelineByStage')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="stage" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="deals" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {data.pipelineByStage.map((row) => (
                  <div key={row.stage_id} className="rounded-lg border border-border/80 bg-background/70 p-3">
                    <p className="font-medium text-sm">{row.stage_name} ({row.deal_count})</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
                      {Object.entries(row.values_by_currency).map(([currency, value]) => (
                        <span key={currency}>{formatCurrency(value, currency)}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('reports.wonLostTrend')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.wonLostTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="won_count" stroke="hsl(160 84% 39%)" strokeWidth={2} />
                    <Line type="monotone" dataKey="lost_count" stroke="hsl(350 84% 55%)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('reports.ownerPerformance')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/75">
                <table className="w-full min-w-[620px]">
                  <thead className="bg-muted/70">
                    <tr>
                      <th className="p-3 text-left text-sm">{t('reports.owner')}</th>
                      <th className="p-3 text-left text-sm">{t('reports.won')}</th>
                      <th className="p-3 text-left text-sm">{t('reports.lost')}</th>
                      <th className="p-3 text-left text-sm">{t('reports.winRate')}</th>
                      <th className="hidden p-3 text-left text-sm md:table-cell">{t('reports.avgDaysToClose')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.ownerPerformance.map((row) => (
                      <tr key={row.owner_id || row.owner_name} className="border-t border-border/70">
                        <td className="p-3 text-sm font-medium">{row.owner_name}</td>
                        <td className="p-3 text-sm">{row.won}</td>
                        <td className="p-3 text-sm">{row.lost}</td>
                        <td className="p-3 text-sm">{row.win_rate}%</td>
                        <td className="hidden p-3 text-sm md:table-cell">{row.avg_days_to_close}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('reports.expectedCloseDeals')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.dealsByExpectedClose.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('reports.noExpectedCloseDeals')}</p>
              ) : data.dealsByExpectedClose.map((deal) => (
                <div key={deal.id} className="flex items-center justify-between rounded-lg border border-border/80 bg-background/70 p-3">
                  <div>
                    <p className="text-sm font-medium">{deal.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(deal.expected_close_date, 'short')}</p>
                  </div>
                  <p className="text-sm">{formatCurrency(deal.value, deal.currency)}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground">
            {t('reports.asOf')}: {formatDate(new Date(), 'long')}
          </p>
        </>
      )}
    </div>
  );
}
