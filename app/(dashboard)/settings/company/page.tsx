'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SettingsNav } from '@/components/settings/settings-nav';

interface CompanySettingsResponse {
  id: string;
  name: string;
  slug: string;
  default_currency: string;
  timezone: string;
  currentUserRole: 'admin' | 'member';
}

export default function CompanySettingsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [role, setRole] = useState<'admin' | 'member'>('member');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    default_currency: 'USD',
    timezone: 'UTC',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/settings/company');
        if (!response.ok) throw new Error('Failed to load company settings');

        const data = (await response.json()) as CompanySettingsResponse;
        setRole(data.currentUserRole);
        setForm({
          name: data.name,
          slug: data.slug,
          default_currency: data.default_currency,
          timezone: data.timezone,
        });
      } catch {
        toast.error(t('common.error'));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [t]);

  const save = async () => {
    try {
      setSaving(true);
      const response = await fetch('/api/settings/company', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (response.status === 403) {
        toast.error(t('settings.adminOnly'));
        return;
      }

      if (!response.ok) throw new Error('Failed to save company settings');

      toast.success(t('settings.saved'));
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t('settings.tabs.company')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('settings.descriptions.company')}</p>
      </div>

      <SettingsNav />

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-6 text-sm text-muted-foreground shadow-sm">{t('common.loading')}</div>
      ) : (
        <div className="space-y-5 rounded-xl border border-border/80 bg-card/80 p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t('settings.company.name')}</Label>
              <Input
                value={form.name}
                disabled={role !== 'admin'}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('settings.company.slug')}</Label>
              <Input
                value={form.slug}
                disabled={role !== 'admin'}
                onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('settings.company.defaultCurrency')}</Label>
              <Select
                value={form.default_currency}
                onValueChange={(value) => setForm((prev) => ({ ...prev, default_currency: value }))}
                disabled={role !== 'admin'}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="TRY">TRY</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('settings.company.timezone')}</Label>
              <Input
                value={form.timezone}
                disabled={role !== 'admin'}
                onChange={(event) => setForm((prev) => ({ ...prev, timezone: event.target.value }))}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={save} disabled={saving || role !== 'admin'}>
              {saving ? t('common.loading') : t('common.save')}
            </Button>
          </div>

          {role !== 'admin' && (
            <p className="text-sm text-muted-foreground">{t('settings.adminOnly')}</p>
          )}
        </div>
      )}
    </div>
  );
}
