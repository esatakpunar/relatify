'use client';

import { usePathname } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/store';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const pathname = usePathname();

  // Onboarding has its own full-page layout
  if (pathname === '/auth/onboarding') {
    return <>{children}</>;
  }

  const panelByRoute: Record<string, { title: string; subtitle: string }> = {
    '/auth/login': {
      title: t('auth.authPanelLoginTitle'),
      subtitle: t('auth.authPanelLoginSubtitle'),
    },
    '/auth/signup': {
      title: t('auth.authPanelSignupTitle'),
      subtitle: t('auth.authPanelSignupSubtitle'),
    },
    '/auth/forgot-password': {
      title: t('auth.authPanelForgotTitle'),
      subtitle: t('auth.authPanelForgotSubtitle'),
    },
    '/auth/reset-password': {
      title: t('auth.authPanelResetTitle'),
      subtitle: t('auth.authPanelResetSubtitle'),
    },
  };

  const panel = panelByRoute[pathname] ?? {
    title: t('auth.authPanelLoginTitle'),
    subtitle: t('auth.authPanelLoginSubtitle'),
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-6 md:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-secondary blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-2">
          <section className="hidden h-full min-h-[460px] rounded-3xl border border-border/80 bg-card p-10 shadow-xl lg:flex lg:flex-col lg:justify-between">
            <div>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight text-foreground">
                {panel.title}
              </h1>
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                {panel.subtitle}
              </p>
              <div className="mt-10 space-y-3">
                <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm text-foreground">
                    {t('auth.authPanelPoint1')}
                  </span>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm text-foreground">
                    {t('auth.authPanelPoint2')}
                  </span>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm text-foreground">
                    {t('auth.authPanelPoint3')}
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              {t('auth.authPanelFooter')}
            </p>
          </section>

          <div className="flex items-center justify-center">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
