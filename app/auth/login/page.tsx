'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthCard } from '@/components/auth/AuthCard';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { useI18n } from '@/lib/i18n/store';
import { LogIn } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect');
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(t('auth.invalidCredentials'));
      setLoading(false);
    } else {
      router.push(redirectTo ?? '/dashboard');
      router.refresh();
    }
  };

  return (
    <AuthCard
      icon={<LogIn className="h-5 w-5 text-primary" />}
      title={t('auth.signInPrompt')}
      onSubmit={handleLogin}
      error={error}
      loading={loading}
      submitDisabled={loading}
      submitLabel={t('auth.login')}
      loadingLabel={t('auth.signingIn')}
      footer={
        <p className="text-center text-sm text-muted-foreground">
          {t('auth.noAccount')}{' '}
          <Link
            href="/auth/signup"
            className="font-medium text-primary hover:underline"
          >
            {t('auth.signup')}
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
      <PasswordInput
        id="password"
        label={t('auth.password')}
        value={password}
        onChange={setPassword}
        required
        disabled={loading}
      />
      <Link
        href="/auth/forgot-password"
        className="text-sm text-primary hover:underline"
      >
        {t('auth.forgotPassword')}
      </Link>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
