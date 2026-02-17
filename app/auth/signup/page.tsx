'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
import { Building2, Sparkles, Workflow } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        toast.error(error.message);
      } else {
        router.push('/auth/onboarding');
        router.refresh();
      }
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center overflow-hidden bg-background px-4 py-6 md:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 right-1/3 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-secondary blur-3xl" />
      </div>

      <div className="relative mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
        <section className="hidden h-full rounded-3xl border border-border/80 bg-white p-10 shadow-xl dark:bg-[hsl(var(--card))] lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              Relatify CRM
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-foreground">
              {t('auth.signUpPrompt')}
            </h1>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              Hesabını aç, şirketini oluştur ve ilk pipeline’ını birkaç adımda canlıya al.
            </p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <Building2 className="h-4 w-4 text-primary" />
              <p className="text-sm text-foreground">Şirket ve ekip kurulumu</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
              <Workflow className="h-4 w-4 text-primary" />
              <p className="text-sm text-foreground">Varsayılan pipeline otomatik hazır</p>
            </div>
          </div>
        </section>

        <Card className="h-full min-h-[430px] w-full max-w-md self-center justify-self-center rounded-3xl border border-border/80 bg-white shadow-xl lg:max-w-none dark:bg-[hsl(var(--card))]">
          <CardHeader className="space-y-2 pt-8">
            <CardTitle className="text-center text-3xl font-semibold tracking-tight">Relatify</CardTitle>
            <CardDescription className="text-center text-sm">
              {t('auth.signUpPrompt')}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSignup}>
            <CardContent className="space-y-5 px-7">
              <div className="space-y-2">
                <Label htmlFor="fullName">{t('auth.fullName')}</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 px-7 pb-8">
              <Button type="submit" className="h-10 w-full rounded-xl" disabled={loading}>
                {loading ? t('common.loading') : t('auth.signup')}
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                {t('auth.hasAccount')}{' '}
                <Link
                  href="/auth/login"
                  className="font-medium text-primary hover:underline"
                >
                  {t('auth.login')}
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
