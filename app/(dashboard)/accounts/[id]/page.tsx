'use client';

import { use, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { AccountFormDialog } from '@/components/crm/account-form-dialog';
import { ContactFormDialog } from '@/components/crm/contact-form-dialog';
import { Timeline } from '@/components/crm/timeline';
import type { Account } from '@/types/crm/accounts';
import type { Contact } from '@/types/crm/contacts';

interface AccountDetailResponse {
  account: Account;
  contacts: Contact[];
}

export default function AccountDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { t } = useI18n();
  const [account, setAccount] = useState<Account | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCreateContactDialog, setShowCreateContactDialog] = useState(false);

  const loadAccount = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/accounts/${resolvedParams.id}`);
      if (!response.ok) throw new Error('Failed to load account');

      const data = (await response.json()) as AccountDetailResponse;
      setAccount(data.account);
      setContacts(data.contacts);
    } catch {
      toast.error(t('common.error'));
      router.push('/accounts');
    } finally {
      setLoading(false);
    }
  }, [resolvedParams.id, router, t]);

  useEffect(() => {
    void loadAccount();
  }, [loadAccount]);

  const handleUpdateAccount = async (data: Partial<Account>) => {
    try {
      const response = await fetch(`/api/accounts/${resolvedParams.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update account');

      toast.success(t('accounts.updateSuccess'));
      setShowEditDialog(false);
      await loadAccount();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleCreateContact = async (data: Partial<Contact>) => {
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, account_id: resolvedParams.id }),
      });

      if (!response.ok) throw new Error('Failed to create contact');

      toast.success(t('contacts.createSuccess'));
      setShowCreateContactDialog(false);
      await loadAccount();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleSetPrimary = async (contactId: string) => {
    if (!account) return;

    try {
      const response = await fetch(`/api/contacts/${contactId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: account.id }),
      });

      if (!response.ok) throw new Error('Failed to set primary contact');

      toast.success(t('contacts.primarySetSuccess'));
      await loadAccount();
    } catch {
      toast.error(t('common.error'));
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>;
  }

  if (!account) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push('/accounts')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-semibold">{account.name}</h1>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEditDialog(true)}>
            <Edit className="h-4 w-4 mr-2" />
            {t('common.edit')}
          </Button>
          <Button onClick={() => setShowCreateContactDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t('contacts.createContact')}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('accounts.accountDetails')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{t('accounts.fields.domain')}</p>
            <p>{account.domain || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('accounts.fields.industry')}</p>
            <p>{account.industry || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('accounts.fields.segment')}</p>
            <p>{account.segment || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('accounts.fields.country')}</p>
            <p>{account.country || '-'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('contacts.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          {contacts.length === 0 ? (
            <p className="text-muted-foreground">{t('contacts.noContacts')}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/75">
              <table className="w-full min-w-[620px]">
                <thead className="bg-muted/70">
                  <tr>
                    <th className="p-3 text-left font-medium md:p-4">{t('contacts.fields.fullName')}</th>
                    <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('contacts.fields.email')}</th>
                    <th className="hidden p-3 text-left font-medium sm:table-cell sm:p-4">{t('contacts.fields.title')}</th>
                    <th className="p-3 text-left font-medium md:p-4">{t('contacts.fields.isPrimary')}</th>
                    <th className="p-3 text-right font-medium md:p-4">{t('contacts.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr key={contact.id} className="border-t border-border/70">
                      <td className="p-3 font-medium md:p-4">{contact.full_name}</td>
                      <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">{contact.email || '-'}</td>
                      <td className="hidden p-3 text-muted-foreground sm:table-cell sm:p-4">{contact.title || '-'}</td>
                      <td className="p-3 text-muted-foreground md:p-4">
                        {contact.is_primary ? t('common.yes') : t('common.no')}
                      </td>
                      <td className="p-3 text-right md:p-4">
                        {!contact.is_primary && (
                          <Button variant="outline" size="sm" onClick={() => void handleSetPrimary(contact.id)}>
                            {t('contacts.setPrimary')}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <AccountFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSubmit={handleUpdateAccount}
        initialData={account}
        mode="edit"
      />

      <ContactFormDialog
        open={showCreateContactDialog}
        onOpenChange={setShowCreateContactDialog}
        onSubmit={handleCreateContact}
        mode="create"
        accounts={[account]}
      />

      <Timeline relatedType="account" relatedId={account.id} />
    </div>
  );
}
