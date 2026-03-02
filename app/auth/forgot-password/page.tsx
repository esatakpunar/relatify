'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthCard } from '@/components/auth/AuthCard';
import { useI18n } from '@/lib/i18n/store';
import { Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/auth/callback?type=recovery`
        : `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback?type=recovery`;

    const supabase = createClient();
    const { error: authError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo: redirectUrl }
    );

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else {
      setSuccess(t('auth.resetLinkSent'));
    }
  };

  return (
    <AuthCard
      icon={<Mail className="h-5 w-5 text-primary" />}
      title={t('auth.forgotPasswordTitle')}
      description={t('auth.forgotPasswordDescription')}
      onSubmit={handleSubmit}
      error={error}
      success={success}
      loading={loading}
      submitDisabled={loading}
      submitLabel={t('auth.sendResetLink')}
      loadingLabel={t('auth.sending')}
      footer={
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/auth/login"
            className="font-medium text-primary hover:underline"
          >
            {t('auth.backToLogin')}
          </Link>
        </p>
      }
    >
      <div className="space-y-2">
        <Label htmlFor="email">{t('auth.email')}</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>
    </AuthCard>
  );
}
