'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ContactFormDialog } from '@/components/crm/contact-form-dialog';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Contact } from '@/types/crm/contacts';
import type { Account } from '@/types/crm/accounts';

interface ContactsApiResponse {
  data: Contact[];
  totalPages: number;
  accounts: Account[];
}

export default function ContactsPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deletingContact, setDeletingContact] = useState<Contact | null>(null);

  const loadContacts = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '50',
      });

      if (search) params.append('search', search);
      if (accountFilter !== 'all') params.append('account_id', accountFilter);

      const response = await fetch(`/api/contacts?${params}`);
      if (!response.ok) throw new Error('Failed to load contacts');

      const data = (await response.json()) as ContactsApiResponse;
      setContacts(data.data);
      setAccounts(data.accounts || []);
      setTotalPages(data.totalPages);
    } catch {
      setLoadError(true);
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [accountFilter, page, search, t]);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  const handleCreateContact = async (data: Partial<Contact>) => {
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create contact');

      toast.success(t('contacts.createSuccess'));
      await loadContacts();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleUpdateContact = async (data: Partial<Contact>) => {
    if (!editingContact) return;

    try {
      const response = await fetch(`/api/contacts/${editingContact.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update contact');

      toast.success(t('contacts.updateSuccess'));
      setEditingContact(null);
      await loadContacts();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleDeleteContact = async () => {
    if (!deletingContact) return;

    try {
      const response = await fetch(`/api/contacts/${deletingContact.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete contact');

      toast.success(t('contacts.deleteSuccess'));
      setDeletingContact(null);
      await loadContacts();
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('contacts.title')}</h1>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('contacts.createContact')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('contacts.searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>

        <Select
          value={accountFilter}
          onValueChange={(value) => {
            setAccountFilter(value);
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('contacts.filters.allAccounts')}</SelectItem>
            {accounts.map((account) => (
              <SelectItem key={account.id} value={account.id}>
                {account.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : loadError ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center">
          <p className="text-lg font-medium">{t('contacts.errorLoading')}</p>
          <Button className="mt-4" variant="outline" onClick={() => void loadContacts()}>
            {t('common.retry')}
          </Button>
        </div>
      ) : contacts.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card/70 p-8 text-center">
          <p className="text-lg font-medium">{t('contacts.noContacts')}</p>
          <p className="text-sm text-muted-foreground mt-2">{t('contacts.noContactsDescription')}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/75 shadow-sm">
          <table className="w-full min-w-[620px]">
            <thead className="bg-muted/70">
              <tr>
                <th className="p-3 text-left font-medium md:p-4">{t('contacts.fields.fullName')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('contacts.fields.email')}</th>
                <th className="p-3 text-left font-medium md:p-4">{t('contacts.fields.phone')}</th>
                <th className="hidden p-3 text-left font-medium lg:table-cell lg:p-4">{t('contacts.fields.account')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('contacts.fields.isPrimary')}</th>
                <th className="p-3 text-right font-medium md:p-4">{t('contacts.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => {
                const accountName = accounts.find((a) => a.id === contact.account_id)?.name;

                return (
                  <tr key={contact.id} className="border-t border-border/70 hover:bg-muted/45">
                    <td className="p-3 font-medium md:p-4">{contact.full_name}</td>
                    <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">{contact.email || '-'}</td>
                    <td className="p-3 text-muted-foreground md:p-4">{contact.phone || '-'}</td>
                    <td className="hidden p-3 text-muted-foreground lg:table-cell lg:p-4">{accountName || '-'}</td>
                    <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">
                      {contact.is_primary ? t('common.yes') : t('common.no')}
                    </td>
                    <td className="p-3 md:p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/contacts/${contact.id}`)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setEditingContact(contact)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeletingContact(contact)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {t('contacts.pagination.page')} {page} {t('contacts.pagination.of')} {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
              {t('contacts.pagination.previous')}
            </Button>
            <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              {t('contacts.pagination.next')}
            </Button>
          </div>
        </div>
      )}

      <ContactFormDialog
        open={showCreateDialog || !!editingContact}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditingContact(null);
          }
        }}
        onSubmit={editingContact ? handleUpdateContact : handleCreateContact}
        initialData={editingContact}
        mode={editingContact ? 'edit' : 'create'}
        accounts={accounts}
      />

      <AlertDialog open={!!deletingContact} onOpenChange={(open) => !open && setDeletingContact(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('contacts.deleteContact')}</AlertDialogTitle>
            <AlertDialogDescription>{t('contacts.deleteConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteContact}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
