'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n/store';
import { SettingsNav } from '@/components/settings/settings-nav';

const cards = [
  { href: '/settings/company', key: 'company' },
  { href: '/settings/team', key: 'team' },
  { href: '/settings/profile', key: 'profile' },
  { href: '/settings/pipelines', key: 'pipelines' },
];

export default function SettingsPage() {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t('settings.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('settings.subtitle')}</p>
      </div>

      <SettingsNav />

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-border/80 bg-card/80 p-5 shadow-sm transition-colors hover:border-primary/50 hover:bg-muted/30"
          >
            <h2 className="font-semibold">{t(`settings.tabs.${card.key}`)}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t(`settings.descriptions.${card.key}`)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
