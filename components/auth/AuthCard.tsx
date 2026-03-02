'use client';

import type { ReactNode, FormEventHandler } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AuthCardProps {
  icon: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  submitLabel: string;
  loadingLabel?: string;
  loading?: boolean;
  submitDisabled?: boolean;
  submitType?: 'submit' | 'button';
  submitVariant?: 'default' | 'outline';
  onSubmit?: FormEventHandler<HTMLFormElement>;
  onSubmitClick?: () => void;
  error?: string | null;
  success?: string | null;
  footer?: ReactNode;
  contentClassName?: string;
  cardClassName?: string;
  iconContainerClassName?: string;
}

export function AuthCard({
  icon,
  title,
  description,
  children,
  submitLabel,
  loadingLabel,
  loading = false,
  submitDisabled = false,
  submitType = 'submit',
  submitVariant = 'default',
  onSubmit,
  onSubmitClick,
  error,
  success,
  footer,
  contentClassName,
  cardClassName,
  iconContainerClassName,
}: AuthCardProps) {
  const body = (
    <>
      <CardContent className={cn('flex-1 space-y-4 pb-6', contentClassName)}>
        {error ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="rounded-md border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">
            {success}
          </div>
        ) : null}
        {children}
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <Button
          type={submitType}
          variant={submitVariant}
          className="h-10 w-full rounded-xl"
          disabled={submitDisabled}
          onClick={onSubmitClick}
        >
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {loading ? (loadingLabel ?? submitLabel) : submitLabel}
        </Button>
        {footer}
      </CardFooter>
    </>
  );

  return (
    <Card
      className={cn(
        'flex flex-col border border-border/80 bg-card shadow-xl lg:min-h-[460px]',
        cardClassName
      )}
    >
      <CardHeader className="space-y-1 pt-8">
        <div
          className={cn(
            'mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10',
            iconContainerClassName
          )}
        >
          {icon}
        </div>
        <CardTitle className="text-2xl font-semibold tracking-tight">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>

      {onSubmit ? (
        <form onSubmit={onSubmit} className="flex h-full flex-1 flex-col">
          {body}
        </form>
      ) : (
        body
      )}
    </Card>
  );
}
