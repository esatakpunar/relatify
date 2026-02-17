'use client';

import { use, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { ContactFormDialog } from '@/components/crm/contact-form-dialog';
import { Timeline } from '@/components/crm/timeline';
import type { Contact } from '@/types/crm/contacts';
import type { Account } from '@/types/crm/accounts';

export default function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { t } = useI18n();
  const [contact, setContact] = useState<Contact | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [contactResponse, accountsResponse] = await Promise.all([
        fetch(`/api/contacts/${resolvedParams.id}`),
        fetch('/api/accounts?page=1&pageSize=200'),
      ]);

      if (!contactResponse.ok) throw new Error('Failed to load contact');
      if (!accountsResponse.ok) throw new Error('Failed to load accounts');

      const contactData = (await contactResponse.json()) as Contact;
      const accountsData = (await accountsResponse.json()) as { data: Account[] };

      setContact(contactData);
      setAccounts(accountsData.data || []);
    } catch {
      toast.error(t('common.error'));
      router.push('/contacts');
    } finally {
      setLoading(false);
    }
  }, [resolvedParams.id, router, t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleUpdateContact = async (data: Partial<Contact>) => {
    try {
      const response = await fetch(`/api/contacts/${resolvedParams.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update contact');

      toast.success(t('contacts.updateSuccess'));
      setShowEditDialog(false);
      await loadData();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>;
  }

  if (!contact) {
    return null;
  }

  const accountName = accounts.find((account) => account.id === contact.account_id)?.name;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push('/contacts')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-semibold">{contact.full_name}</h1>
        </div>

        <Button variant="outline" onClick={() => setShowEditDialog(true)}>
          <Edit className="h-4 w-4 mr-2" />
          {t('common.edit')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('contacts.contactDetails')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{t('contacts.fields.email')}</p>
            <p>{contact.email || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('contacts.fields.phone')}</p>
            <p>{contact.phone || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('contacts.fields.title')}</p>
            <p>{contact.title || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('contacts.fields.account')}</p>
            <p>{accountName || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('contacts.fields.isPrimary')}</p>
            <p>{contact.is_primary ? t('common.yes') : t('common.no')}</p>
          </div>
        </CardContent>
      </Card>

      <ContactFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSubmit={handleUpdateContact}
        initialData={contact}
        mode="edit"
        accounts={accounts}
      />

      <Timeline relatedType="contact" relatedId={contact.id} />
    </div>
  );
}
