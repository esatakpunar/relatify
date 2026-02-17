'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n/store';
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCircle,
  Briefcase,
  Workflow,
  Calendar,
  BarChart3,
  Settings,
  ChevronLeft,
} from 'lucide-react';
import type { Profile, Company } from '@/types/auth';

interface SidebarProps {
  profile: Profile;
  currentCompany: Company;
  onNavigate?: () => void;
  className?: string;
}

const navigation = [
  { name: 'dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'leads', href: '/leads', icon: UserCircle },
  { name: 'accounts', href: '/accounts', icon: Building2 },
  { name: 'contacts', href: '/contacts', icon: Users },
  { name: 'deals', href: '/deals', icon: Briefcase },
  { name: 'pipeline', href: '/pipeline', icon: Workflow },
  { name: 'activities', href: '/activities', icon: Calendar },
  { name: 'reports', href: '/reports', icon: BarChart3 },
];

export function Sidebar({ profile, currentCompany, onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('relatify-sidebar-collapsed');
    if (saved) {
      setIsCollapsed(saved === '1');
    }
  }, []);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('relatify-sidebar-collapsed', next ? '1' : '0');
      return next;
    });
  };

  const collapseLabel = isCollapsed
    ? (locale === 'tr' ? 'Genişlet' : 'Expand')
    : (locale === 'tr' ? 'Daralt' : 'Collapse');
  const settingsActive = pathname === '/settings' || pathname.startsWith('/settings/');

  return (
    <div className={cn(
      'flex flex-col border-r border-border/80 bg-white text-foreground transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] dark:bg-[hsl(var(--card))]',
      isCollapsed ? 'w-16' : 'w-64',
      className
    )}>
      {/* Logo */}
      <div className={cn(
        'flex h-16 items-center border-b border-border/80',
        isCollapsed ? 'justify-center px-0' : 'px-6'
      )}>
        <h1 className={cn(
          'text-2xl font-semibold tracking-tight transition-all duration-300',
          isCollapsed ? 'w-0 overflow-hidden opacity-0' : 'w-auto opacity-100'
        )}>
          Relatify
        </h1>
        {isCollapsed && <span className="text-xl font-semibold">R</span>}
      </div>

      {/* Company info */}
      <div className={cn(
        'border-b border-border/80 py-4',
        isCollapsed ? 'px-2 text-center' : 'px-6'
      )}>
        <p className={cn(
          'text-sm font-medium text-foreground transition-all',
          isCollapsed ? 'truncate text-xs' : 'text-sm'
        )}>
          {isCollapsed ? currentCompany.name.slice(0, 1) : currentCompany.name}
        </p>
        {!isCollapsed && (
          <p className="text-xs text-muted-foreground">{profile.full_name}</p>
        )}
      </div>

      {/* Navigation */}
      <nav className={cn(
        'flex-1 space-y-1 overflow-y-auto py-6',
        isCollapsed ? 'px-2' : 'px-4'
      )}>
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              title={isCollapsed ? t(`nav.${item.name}`) : undefined}
              className={cn(
                'flex items-center rounded-md text-sm font-medium transition-colors',
                isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-300',
                isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
              )}>
                {t(`nav.${item.name}`)}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className={cn(
        'space-y-1 border-t border-border/80 py-3',
        isCollapsed ? 'px-2' : 'px-4'
      )}>
        <Link
          href="/settings"
          onClick={onNavigate}
          title={isCollapsed ? t('nav.settings') : undefined}
          className={cn(
            'flex items-center rounded-md text-sm font-medium transition-colors',
            isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2',
            settingsActive
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
        >
          <Settings className="h-5 w-5 shrink-0" />
          <span className={cn(
            'overflow-hidden whitespace-nowrap transition-all duration-300',
            isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
          )}>
            {t('nav.settings')}
          </span>
        </Link>

        <button
          type="button"
          onClick={toggleCollapse}
          title={collapseLabel}
          className={cn(
            'hidden w-full items-center rounded-md text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground md:flex',
            isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2'
          )}
          aria-label={collapseLabel}
        >
          <ChevronLeft
            className={cn(
              'h-5 w-5 shrink-0 transition-transform duration-300',
              isCollapsed && 'rotate-180'
            )}
          />
          <span className={cn(
            'overflow-hidden whitespace-nowrap transition-all duration-300',
            isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
          )}>
            {collapseLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
