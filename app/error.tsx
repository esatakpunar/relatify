'use client';

import { useEffect } from 'react';
import { useI18n } from '@/lib/i18n/store';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
        <div className="w-full max-w-md rounded-xl border border-border/80 bg-card/90 p-6 text-center shadow-sm">
          <h2 className="text-xl font-semibold">{t('common.error')}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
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
      </body>
    </html>
  );
}
