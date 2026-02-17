'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n/store';

const links = [
  { href: '/settings/company', key: 'company' },
  { href: '/settings/team', key: 'team' },
  { href: '/settings/profile', key: 'profile' },
  { href: '/settings/pipelines', key: 'pipelines' },
];

export function SettingsNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'rounded-md border px-3 py-2 text-sm transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background/80 text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {t(`settings.tabs.${link.key}`)}
          </Link>
        );
      })}
    </div>
  );
}
