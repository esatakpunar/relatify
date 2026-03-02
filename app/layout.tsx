import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { I18nHydrator } from '@/components/providers/i18n-hydrator';

export const metadata: Metadata = {
  title: 'Dealogify CRM',
  description: 'Simple, fast CRM for small and medium sales teams',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <I18nHydrator />
        {children}
        <Toaster position="bottom-right" closeButton={false} />
      </body>
    </html>
  );
}
