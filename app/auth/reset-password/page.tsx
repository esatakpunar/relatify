'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { AuthCard } from '@/components/auth/AuthCard';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { useI18n } from '@/lib/i18n/store';
import { KeyRound } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);

  const successRef = useRef(false);
  const recoveryRef = useRef(false);

  useEffect(() => {
    const supabase = createClient();

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setHasRecoverySession(true);
        recoveryRef.current = true;
      }
    };
    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setHasRecoverySession(true);
        recoveryRef.current = true;
        setError(null);
      } else if (event === 'SIGNED_OUT') {
        if (!successRef.current && !recoveryRef.current) {
          setError(t('auth.invalidOrExpiredLink'));
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    successRef.current = !!success;
  }, [success]);

  useEffect(() => {
    recoveryRef.current = hasRecoverySession;
  }, [hasRecoverySession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError(t('auth.passwordsDoNotMatch'));
      return;
    }

    if (password.length < 6) {
      setError(t('auth.passwordMinLength'));
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess(t('auth.passwordUpdated'));
      await supabase.auth.signOut();
      router.push('/auth/login');
      router.refresh();
    }
  };

  return (
    <AuthCard
      icon={<KeyRound className="h-5 w-5 text-primary" />}
      title={t('auth.resetPasswordTitle')}
      description={t('auth.resetPasswordDescription')}
      onSubmit={handleSubmit}
      error={!success ? error : null}
      success={success}
      loading={loading}
      submitDisabled={loading}
      submitLabel={t('auth.updatePassword')}
      loadingLabel={t('auth.updatingPassword')}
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
      <PasswordInput
        id="password"
        label={t('auth.newPassword')}
        value={password}
        onChange={setPassword}
        required
        disabled={loading}
        minLength={6}
      />
      <PasswordInput
        id="confirm-password"
        label={t('auth.confirmPassword')}
        value={confirmPassword}
        onChange={setConfirmPassword}
        required
        disabled={loading}
        minLength={6}
      />
    </AuthCard>
  );
}
