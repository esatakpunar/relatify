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

interface ProfileSettingsResponse {
  user_id: string;
  full_name: string;
  avatar_initials: string;
  timezone: string;
  locale: 'en' | 'tr' | 'de' | 'es';
  email: string | null;
}

export default function ProfileSettingsPage() {
  const { t, setLocale } = useI18n();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProfileSettingsResponse>({
    user_id: '',
    full_name: '',
    avatar_initials: '',
    timezone: 'UTC',
    locale: 'en',
    email: null,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/settings/profile');
        if (!response.ok) throw new Error('Failed to load profile settings');

        const data = (await response.json()) as ProfileSettingsResponse;
        setForm(data);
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
      const response = await fetch('/api/settings/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.full_name,
          timezone: form.timezone,
          locale: form.locale,
        }),
      });

      if (!response.ok) throw new Error('Failed to save profile settings');

      setLocale(form.locale);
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
        <h1 className="text-3xl font-semibold">{t('settings.tabs.profile')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('settings.descriptions.profile')}</p>
      </div>

      <SettingsNav />

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-6 text-sm text-muted-foreground shadow-sm">{t('common.loading')}</div>
      ) : (
        <div className="space-y-5 rounded-xl border border-border/80 bg-card/80 p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t('profile.fullName')}</Label>
              <Input
                value={form.full_name}
                onChange={(event) => setForm((prev) => ({ ...prev, full_name: event.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('profile.email')}</Label>
              <Input value={form.email ?? ''} disabled />
            </div>

            <div className="space-y-2">
              <Label>{t('profile.timezone')}</Label>
              <Input
                value={form.timezone}
                onChange={(event) => setForm((prev) => ({ ...prev, timezone: event.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('profile.locale')}</Label>
              <Select
                value={form.locale}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, locale: value as 'en' | 'tr' | 'de' | 'es' }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="tr">Türkçe</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={save} disabled={saving}>
              {saving ? t('common.loading') : t('common.save')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
