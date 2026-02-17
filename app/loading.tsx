'use client';

import { useI18n } from '@/lib/i18n/store';

export default function RootLoading() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="rounded-xl border border-border/80 bg-card/90 px-4 py-3 text-sm text-muted-foreground shadow-sm">
        {t('common.loading')}
      </div>
    </div>
  );
}
