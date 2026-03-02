'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n/store';
import { Check, ChevronDown, ChevronRight, Languages, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import type { Profile } from '@/types/auth';
import { getInitials } from '@/lib/utils';
import { GlobalSearch } from '@/components/layout/global-search';
import { NotificationCenter } from '@/components/layout/notification-center';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  profile: Profile;
  onOpenMobileSidebar?: () => void;
}

export function Header({ profile, onOpenMobileSidebar }: HeaderProps) {
  const router = useRouter();
  const { t, setLocale, locale } = useI18n();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('relatify-theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = saved || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error(t('common.error'));
    } else {
      router.push('/auth/login');
      router.refresh();
    }
  };

  const handleLocaleChange = (newLocale: 'en' | 'tr' | 'de' | 'es') => {
    setLocale(newLocale);
    toast.success(t('profile.localeUpdated'));
  };

  const handleThemeToggle = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('relatify-theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };

  const languages: Array<{ value: 'en' | 'tr' | 'de' | 'es'; label: string; flag: string }> = [
    { value: 'en', label: 'English', flag: '🇺🇸' },
    { value: 'tr', label: 'Türkçe', flag: '🇹🇷' },
    { value: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { value: 'es', label: 'Español', flag: '🇪🇸' },
  ];

  return (
    <header className="relative z-[90] flex h-16 items-center justify-between border-b border-border/45 bg-background/80 px-4 backdrop-blur-md md:px-6 supports-[backdrop-filter]:bg-background/65">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onOpenMobileSidebar}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-4">
        <NotificationCenter />

        <DropdownMenu open={profileMenuOpen} onOpenChange={(open) => {
          setProfileMenuOpen(open);
          if (!open) setLanguageMenuOpen(false);
        }}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                {getInitials(profile.full_name)}
              </div>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="space-y-0.5">
              <p className="text-sm font-medium">{profile.full_name}</p>
              <p className="text-xs font-normal text-muted-foreground">{profile.email || '-'}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                setLanguageMenuOpen((prev) => !prev);
              }}
            >
              <Languages className="h-4 w-4" />
              <span className="flex-1">{t('profile.locale')}</span>
              <ChevronRight className={`h-4 w-4 transition-transform ${languageMenuOpen ? 'rotate-90' : ''}`} />
            </DropdownMenuItem>
            {languageMenuOpen && (
              <div className="space-y-1 px-1 pb-1">
                {languages.map((item) => (
                  <DropdownMenuItem
                    key={item.value}
                    className="pl-6"
                    onSelect={() => handleLocaleChange(item.value)}
                  >
                    <span className="text-base leading-none" aria-hidden="true">{item.flag}</span>
                    <span className="flex-1">{item.label}</span>
                    {locale === item.value && <Check className="h-4 w-4 text-primary" />}
                  </DropdownMenuItem>
                ))}
              </div>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleThemeToggle}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" />
              {t('auth.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
