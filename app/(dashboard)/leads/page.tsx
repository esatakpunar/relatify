'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { LeadFormDialog } from '@/components/crm/lead-form-dialog';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Lead, LeadOwner, LeadSource, LeadStatus } from '@/types/crm/leads';
import { formatDate } from '@/lib/utils';

interface LeadsApiResponse {
  data: Lead[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  owners: LeadOwner[];
  currentUserRole: 'admin' | 'member';
}

export default function LeadsPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [owners, setOwners] = useState<LeadOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<LeadSource | 'all'>('all');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'member'>('member');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);

  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '50',
      });

      if (search) params.append('search', search);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (sourceFilter !== 'all') params.append('source', sourceFilter);
      if (ownerFilter !== 'all') params.append('owner_id', ownerFilter);

      const response = await fetch(`/api/leads?${params}`);
      if (!response.ok) throw new Error('Failed to load leads');

      const data = (await response.json()) as LeadsApiResponse;
      setLeads(data.data);
      setTotalPages(data.totalPages);
      setOwners(data.owners || []);
      setCurrentUserRole(data.currentUserRole || 'member');
    } catch {
      setLoadError(true);
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [ownerFilter, page, search, sourceFilter, statusFilter, t]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  const handleCreateLead = async (data: Partial<Lead>) => {
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create lead');

      toast.success(t('leads.createSuccess'));
      await loadLeads();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleUpdateLead = async (data: Partial<Lead>) => {
    if (!editingLead) return;

    try {
      const response = await fetch(`/api/leads/${editingLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update lead');

      toast.success(t('leads.updateSuccess'));
      setEditingLead(null);
      await loadLeads();
    } catch (error) {
      toast.error(t('common.error'));
      throw error;
    }
  };

  const handleDeleteLead = async () => {
    if (!deletingLead) return;

    try {
      const response = await fetch(`/api/leads/${deletingLead.id}`, {
        method: 'DELETE',
      });

      if (response.status === 403) {
        toast.error(t('leads.deleteForbidden'));
        return;
      }

      if (!response.ok) throw new Error('Failed to delete lead');

      toast.success(t('leads.deleteSuccess'));
      setDeletingLead(null);
      await loadLeads();
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{t('leads.title')}</h1>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('leads.createLead')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('leads.searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as LeadStatus | 'all');
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('leads.filters.all')}</SelectItem>
            <SelectItem value="new">{t('leads.statuses.new')}</SelectItem>
            <SelectItem value="contacted">{t('leads.statuses.contacted')}</SelectItem>
            <SelectItem value="qualified">{t('leads.statuses.qualified')}</SelectItem>
            <SelectItem value="unqualified">{t('leads.statuses.unqualified')}</SelectItem>
            <SelectItem value="converted">{t('leads.statuses.converted')}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={sourceFilter}
          onValueChange={(value) => {
            setSourceFilter(value as LeadSource | 'all');
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('leads.filters.allSources')}</SelectItem>
            <SelectItem value="website">{t('leads.sources.website')}</SelectItem>
            <SelectItem value="referral">{t('leads.sources.referral')}</SelectItem>
            <SelectItem value="social_media">{t('leads.sources.social_media')}</SelectItem>
            <SelectItem value="cold_call">{t('leads.sources.cold_call')}</SelectItem>
            <SelectItem value="event">{t('leads.sources.event')}</SelectItem>
            <SelectItem value="advertising">{t('leads.sources.advertising')}</SelectItem>
            <SelectItem value="other">{t('leads.sources.other')}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={ownerFilter}
          onValueChange={(value) => {
            setOwnerFilter(value);
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('leads.filters.allOwners')}</SelectItem>
            {owners.map((owner) => (
              <SelectItem key={owner.user_id} value={owner.user_id}>
                {owner.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
      ) : loadError ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-8 text-center">
          <p className="text-lg font-medium">{t('leads.errorLoading')}</p>
          <Button className="mt-4" variant="outline" onClick={() => void loadLeads()}>
            {t('common.retry')}
          </Button>
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-border/80 bg-card/70 p-8 text-center">
          <p className="text-lg font-medium">{t('leads.noLeads')}</p>
          <p className="text-sm text-muted-foreground mt-2">{t('leads.noLeadsDescription')}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/80 bg-background/70">
          <table className="w-full min-w-[700px]">
            <thead className="bg-muted/70">
              <tr>
                <th className="p-3 text-left font-medium md:p-4">{t('leads.fields.name')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('leads.fields.companyName')}</th>
                <th className="hidden p-3 text-left font-medium lg:table-cell lg:p-4">{t('leads.fields.email')}</th>
                <th className="hidden p-3 text-left font-medium sm:table-cell sm:p-4">{t('leads.fields.owner')}</th>
                <th className="p-3 text-left font-medium md:p-4">{t('leads.fields.status')}</th>
                <th className="hidden p-3 text-left font-medium lg:table-cell lg:p-4">{t('leads.fields.source')}</th>
                <th className="hidden p-3 text-left font-medium md:table-cell md:p-4">{t('leads.fields.createdAt')}</th>
                <th className="p-3 text-right font-medium md:p-4">{t('leads.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => {
                const ownerName = owners.find((owner) => owner.user_id === lead.owner_id)?.full_name;

                return (
                  <tr key={lead.id} className="border-t border-border/70 hover:bg-muted/40">
                    <td className="p-3 font-medium md:p-4">{lead.name}</td>
                    <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">{lead.company_name || '-'}</td>
                    <td className="hidden p-3 text-muted-foreground lg:table-cell lg:p-4">{lead.email || '-'}</td>
                    <td className="hidden p-3 text-muted-foreground sm:table-cell sm:p-4">{ownerName || '-'}</td>
                    <td className="p-3 md:p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          lead.status === 'converted'
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                            : lead.status === 'qualified'
                              ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                              : lead.status === 'contacted'
                                ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                                : lead.status === 'unqualified'
                                  ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                  : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {t(`leads.statuses.${lead.status}`)}
                      </span>
                    </td>
                    <td className="hidden p-3 text-muted-foreground lg:table-cell lg:p-4">
                      {lead.source ? t(`leads.sources.${lead.source}`) : '-'}
                    </td>
                    <td className="hidden p-3 text-muted-foreground md:table-cell md:p-4">{formatDate(lead.created_at)}</td>
                    <td className="p-3 md:p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/leads/${lead.id}`)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setEditingLead(lead)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {currentUserRole === 'admin' && (
                          <Button variant="ghost" size="sm" onClick={() => setDeletingLead(lead)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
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
            {t('leads.pagination.page')} {page} {t('leads.pagination.of')} {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
              {t('leads.pagination.previous')}
            </Button>
            <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              {t('leads.pagination.next')}
            </Button>
          </div>
        </div>
      )}

      <LeadFormDialog
        open={showCreateDialog || !!editingLead}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditingLead(null);
          }
        }}
        onSubmit={editingLead ? handleUpdateLead : handleCreateLead}
        initialData={editingLead}
        mode={editingLead ? 'edit' : 'create'}
      />

      <AlertDialog open={!!deletingLead} onOpenChange={(open) => !open && setDeletingLead(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('leads.deleteLead')}</AlertDialogTitle>
            <AlertDialogDescription>{t('leads.deleteConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteLead}>{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
