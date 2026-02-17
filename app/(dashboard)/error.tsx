'use client';

import { useI18n } from '@/lib/i18n/store';

export default function DashboardError({ reset }: { reset: () => void }) {
  const { t } = useI18n();

  return (
    <div className="rounded-xl border border-border/80 bg-card/80 p-6 text-center shadow-sm">
      <h2 className="text-lg font-semibold">{t('common.error')}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t('common.retry')}
      </p>
      <button
        type="button"
        className="mt-4 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        onClick={reset}
      >
        {t('common.retry')}
      </button>
    </div>
  );
}
