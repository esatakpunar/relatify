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
import { AccountFormDialog } from '@/components/crm/account-form-dialog';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Account } from '@/types/crm/accounts';

interface AccountsApiResponse {
  data: Account[];
  totalPages: number;
}

export default function AccountsPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '50',
      });

      if (search) params.append('search', search);

      const response = await fetch(`/api/accounts?${params}`);
      if (!response.ok) throw new Error('Failed to load accounts');

      const data = (await response.json()) as AccountsApiResponse;
      setAccounts(data.data);
      setTotalPages(data.totalPages);
    } catch {
      setLoadError(true);
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [page, search, t]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const handleCreateAccount = async (data: Partial<Account>) => {
    try {
      const response = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create account');

      toast.success(t('accounts.createSuccess'));
      await loadAccounts();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleUpdateAccount = async (data: Partial<Account>) => {
    if (!editingAccount) return;

    try {
      const response = await fetch(`/api/accounts/${editingAccount.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update account');

      toast.success(t('accounts.updateSuccess'));
      setEditingAccount(null);
      await loadAccounts();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletingAccount) return;

    try {
      const response = await fetch(`/api/accounts/${deletingAccount.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete account');

      toast.success(t('accounts.deleteSuccess'));
      setDeletingAccount(null);
      await loadAccounts();
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('accounts.title')}</h1>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('accounts.createAccount')}
        </Button>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('accounts.searchPlaceholder')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : loadError ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center">
          <p className="text-lg font-medium">{t('accounts.errorLoading')}</p>
          <Button className="mt-4" variant="outline" onClick={() => void loadAccounts()}>
            {t('common.retry')}
          </Button>
        </div>
      ) : accounts.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card/70 p-8 text-center">
          <p className="text-lg font-medium">{t('accounts.noAccounts')}</p>
          <p className="text-sm text-muted-foreground mt-2">{t('accounts.noAccountsDescription')}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/75 shadow-sm">
          <table className="w-full min-w-[620px]">
            <thead className="bg-muted/70">
              <tr>
                <th className="p-3 text-left font-medium md:p-4">{t('accounts.fields.name')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('accounts.fields.domain')}</th>
                <th className="hidden p-3 text-left font-medium lg:table-cell lg:p-4">{t('accounts.fields.industry')}</th>
                <th className="p-3 text-left font-medium md:p-4">{t('accounts.fields.country')}</th>
                <th className="p-3 text-right font-medium md:p-4">{t('accounts.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id} className="border-t border-border/70 hover:bg-muted/45">
                  <td className="p-3 font-medium md:p-4">{account.name}</td>
                  <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">{account.domain || '-'}</td>
                  <td className="hidden p-3 text-muted-foreground lg:table-cell lg:p-4">{account.industry || '-'}</td>
                  <td className="p-3 text-muted-foreground md:p-4">{account.country || '-'}</td>
                  <td className="p-3 md:p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => router.push(`/accounts/${account.id}`)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setEditingAccount(account)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeletingAccount(account)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {t('accounts.pagination.page')} {page} {t('accounts.pagination.of')} {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
              {t('accounts.pagination.previous')}
            </Button>
            <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              {t('accounts.pagination.next')}
            </Button>
          </div>
        </div>
      )}

      <AccountFormDialog
        open={showCreateDialog || !!editingAccount}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditingAccount(null);
          }
        }}
        onSubmit={editingAccount ? handleUpdateAccount : handleCreateAccount}
        initialData={editingAccount}
        mode={editingAccount ? 'edit' : 'create'}
      />

      <AlertDialog open={!!deletingAccount} onOpenChange={(open) => !open && setDeletingAccount(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('accounts.deleteAccount')}</AlertDialogTitle>
            <AlertDialogDescription>{t('accounts.deleteConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAccount}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
