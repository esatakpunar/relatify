'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Briefcase, Building2, Search, UserCircle, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { useI18n } from '@/lib/i18n/store';
import type { SearchResult } from '@/types/search';

export function GlobalSearch() {
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=4`);
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as SearchResult[];
        setResults(data);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timeoutId);
  }, [open, query]);

  const shortcutLabel = useMemo(
    () => (typeof navigator !== 'undefined' && /Mac/.test(navigator.userAgent) ? 'Cmd+K' : 'Ctrl+K'),
    []
  );
  const hasEnoughQuery = query.trim().length >= 2;

  return (
    <>
      <Button
        variant="outline"
        className="h-10 w-56 justify-between rounded-2xl border border-border/65 bg-muted/45 text-muted-foreground shadow-none transition-colors hover:border-border hover:bg-muted/65 dark:bg-muted/30 dark:hover:bg-muted/45"
        onClick={() => setOpen(true)}
      >
        <span className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          {t('search.placeholder')}
        </span>
        <span className="text-[11px] text-muted-foreground/90">{shortcutLabel}</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showClose={false} className="max-w-2xl overflow-hidden border-border bg-background p-0">
          <div className="border-b border-border/80 px-4 py-3">
            <div className="flex items-center gap-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('search.inputPlaceholder')}
                autoFocus
                className="h-9 border-0 bg-transparent px-0 text-sm shadow-none focus:border-0 focus-visible:border-0"
              />
              <span className="rounded-md border border-border bg-muted px-2 py-1 text-[11px] text-muted-foreground">
                Esc
              </span>
            </div>
          </div>

          <div className="max-h-[360px] overflow-y-auto p-2">
            {loading ? (
              <div className="rounded-lg px-3 py-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
            ) : !hasEnoughQuery ? (
              <div className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
                {t('search.description')}
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-lg px-3 py-8 text-center text-sm text-muted-foreground">{t('search.empty')}</div>
            ) : (
              <ul className="space-y-1">
                {results.map((result) => (
                  <li key={`${result.type}-${result.id}`}>
                    <button
                      type="button"
                      className="group flex w-full items-center justify-between rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:border-border hover:bg-muted/60"
                      onClick={() => {
                        router.push(result.href);
                        setOpen(false);
                        setQuery('');
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          {result.type === 'lead' && <UserCircle className="h-4 w-4" />}
                          {result.type === 'account' && <Building2 className="h-4 w-4" />}
                          {result.type === 'contact' && <Users className="h-4 w-4" />}
                          {result.type === 'deal' && <Briefcase className="h-4 w-4" />}
                        </span>
                        <div>
                          <div className="text-sm font-medium">{result.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {t(`search.types.${result.type}`)}
                            {result.subtitle ? ` • ${result.subtitle}` : ''}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
