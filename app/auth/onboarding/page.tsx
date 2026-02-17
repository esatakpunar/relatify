'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/store';
import { Building2, Loader2, Sparkles, UserCircle, Workflow } from 'lucide-react';

interface OnboardingData {
  fullName: string;
  timezone: string;
  companyName: string;
  companySlug: string;
  pipelineName: string;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [userId, setUserId] = useState<string>('');

  const [data, setData] = useState<OnboardingData>({
    fullName: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    companyName: '',
    companySlug: '',
    pipelineName: t('onboarding.defaultPipeline'),
  });

  useEffect(() => {
    const getUserData = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const fullName =
          (user.user_metadata.full_name as string) || user.email || '';
        setData((prev) => ({ ...prev, fullName }));
      }
    };
    void getUserData();
  }, []);

  const checkSlugAvailability = async (slug: string) => {
    if (!slug || slug.length < 3) {
      setSlugAvailable(null);
      return;
    }

    setCheckingSlug(true);
    try {
      const response = await fetch('/api/check-slug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      const { available } = await response.json();
      setSlugAvailable(available);
    } catch (error) {
      console.error('Error checking slug:', error);
    } finally {
      setCheckingSlug(false);
    }
  };

  const handleSlugChange = (value: string) => {
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .replace(/^-+|-+$/g, '');
    setData({ ...data, companySlug: slug });
    if (slug.length >= 3) {
      void checkSlugAvailability(slug);
    } else {
      setSlugAvailable(null);
    }
  };

  const handleNext = () => {
    if (step === 1 && !data.fullName) {
      toast.error(t('common.required'));
      return;
    }
    if (step === 2) {
      if (!data.companyName || !data.companySlug) {
        toast.error(t('common.required'));
        return;
      }
      if (slugAvailable === false) {
        toast.error(t('onboarding.slugTaken'));
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  const handleFinish = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          fullName: data.fullName,
          timezone: data.timezone,
          companyName: data.companyName,
          companySlug: data.companySlug,
          pipelineName: data.pipelineName,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to complete onboarding');
      }

      toast.success(t('onboarding.welcome'));
      router.push('/dashboard');
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('common.error');
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center overflow-hidden bg-background px-4 py-6 md:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/3 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-secondary blur-3xl" />
      </div>

      <Card className="relative mx-auto w-full max-w-3xl rounded-3xl border border-border/80 bg-white shadow-xl dark:bg-[hsl(var(--card))]">
        <CardHeader className="space-y-2 pb-3 pt-8">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Relatify CRM
          </p>
          <CardTitle className="text-3xl font-semibold tracking-tight">{t('onboarding.welcome')}</CardTitle>
          <CardDescription>{t('onboarding.getStarted')}</CardDescription>
        </CardHeader>
        <CardContent className="px-7 md:px-8">
          <div className="mb-8 grid grid-cols-3 gap-3">
            {[
              { id: 1, icon: UserCircle },
              { id: 2, icon: Building2 },
              { id: 3, icon: Workflow },
            ].map((item) => {
              const Icon = item.icon;
              const active = item.id <= step;

              return (
                <div key={item.id} className="rounded-2xl border border-border bg-muted/30 p-3 text-center">
                  <div
                    className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full ${
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs text-muted-foreground">{t(`onboarding.step${item.id}Title`)}</p>
                </div>
              );
            })}
          </div>

          {step === 1 && (
            <div className="space-y-4 rounded-2xl border border-border bg-muted/20 p-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">{t('onboarding.fullName')}</Label>
                <Input
                  id="fullName"
                  value={data.fullName}
                  onChange={(e) =>
                    setData({ ...data, fullName: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">{t('onboarding.timezone')}</Label>
                <Input
                  id="timezone"
                  value={data.timezone}
                  onChange={(e) =>
                    setData({ ...data, timezone: e.target.value })
                  }
                  required
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 rounded-2xl border border-border bg-muted/20 p-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">{t('onboarding.companyName')}</Label>
                <Input
                  id="companyName"
                  value={data.companyName}
                  onChange={(e) =>
                    setData({ ...data, companyName: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companySlug">{t('onboarding.companySlug')}</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="companySlug"
                    value={data.companySlug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="my-company"
                    required
                  />
                  {checkingSlug && <Loader2 className="h-4 w-4 animate-spin" />}
                  {!checkingSlug && slugAvailable === true && (
                    <span className="text-sm text-green-600">{t('onboarding.slugAvailable')}</span>
                  )}
                  {!checkingSlug && slugAvailable === false && (
                    <span className="text-sm text-red-600">{t('onboarding.slugTaken')}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 rounded-2xl border border-border bg-muted/20 p-4">
              <div className="space-y-2">
                <Label htmlFor="pipelineName">{t('onboarding.pipelineName')}</Label>
                <Input
                  id="pipelineName"
                  value={data.pipelineName}
                  onChange={(e) =>
                    setData({ ...data, pipelineName: e.target.value })
                  }
                  required
                />
              </div>
              <p className="text-sm text-muted-foreground">{t('onboarding.step3Description')}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between px-7 pb-8 md:px-8">
          <Button
            variant="outline"
            className="h-10 rounded-xl"
            onClick={handlePrevious}
            disabled={step === 1 || loading}
          >
            {t('onboarding.previous')}
          </Button>
          {step < 3 ? (
            <Button className="h-10 rounded-xl" onClick={handleNext} disabled={loading}>
              {t('onboarding.next')}
            </Button>
          ) : (
            <Button className="h-10 rounded-xl" onClick={handleFinish} disabled={loading}>
              {loading ? t('onboarding.completing') : t('onboarding.finish')}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
