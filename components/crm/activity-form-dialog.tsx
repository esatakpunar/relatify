'use client';

import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Activity, ActivityType, RelatedType } from '@/types/crm/activities';

interface RelatedOption {
  id: string;
  label: string;
}

interface RelatedOptions {
  leads: RelatedOption[];
  accounts: RelatedOption[];
  contacts: RelatedOption[];
  deals: RelatedOption[];
}

interface OwnerOption {
  user_id: string;
  full_name: string;
}

interface ActivityFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Partial<Activity>) => Promise<void>;
  initialData?: Activity | null;
  mode: 'create' | 'edit';
  owners: OwnerOption[];
  relatedOptions: RelatedOptions;
}

const activityTypes: ActivityType[] = ['call', 'email', 'meeting', 'task', 'note'];
const relatedTypes: RelatedType[] = ['lead', 'account', 'contact', 'deal'];

export function ActivityFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  mode,
  owners,
  relatedOptions,
}: ActivityFormDialogProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'task' as ActivityType,
    subject: '',
    description: '',
    related_type: 'none',
    related_id: 'none',
    assigned_to: 'none',
    due_at: '',
  });

  const selectedRelatedList = useMemo(() => {
    if (formData.related_type === 'lead') return relatedOptions.leads;
    if (formData.related_type === 'account') return relatedOptions.accounts;
    if (formData.related_type === 'contact') return relatedOptions.contacts;
    if (formData.related_type === 'deal') return relatedOptions.deals;
    return [];
  }, [formData.related_type, relatedOptions]);

  useEffect(() => {
    if (initialData) {
      const dueDate = initialData.due_at ? new Date(initialData.due_at).toISOString().slice(0, 16) : '';
      setFormData({
        type: initialData.type,
        subject: initialData.subject,
        description: initialData.description || '',
        related_type: initialData.related_type || 'none',
        related_id: initialData.related_id || 'none',
        assigned_to: initialData.assigned_to || 'none',
        due_at: dueDate,
      });
      return;
    }

    setFormData({
      type: 'task',
      subject: '',
      description: '',
      related_type: 'none',
      related_id: 'none',
      assigned_to: 'none',
      due_at: '',
    });
  }, [initialData, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        type: formData.type,
        subject: formData.subject,
        description: formData.description || null,
        related_type: formData.related_type === 'none' ? null : (formData.related_type as RelatedType),
        related_id: formData.related_id === 'none' ? null : formData.related_id,
        assigned_to: formData.assigned_to === 'none' ? null : formData.assigned_to,
        due_at: formData.due_at ? new Date(formData.due_at).toISOString() : null,
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? t('activities.createActivity') : t('activities.editActivity')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('activities.fields.type')}</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as ActivityType })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activityTypes.map((type) => (
                    <SelectItem key={type} value={type}>{t(`activities.types.${type}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('activities.fields.assignedTo')}</Label>
              <Select value={formData.assigned_to} onValueChange={(value) => setFormData({ ...formData, assigned_to: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('activities.unassigned')}</SelectItem>
                  {owners.map((owner) => (
                    <SelectItem key={owner.user_id} value={owner.user_id}>{owner.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">{t('activities.fields.subject')} *</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t('activities.fields.description')}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('activities.fields.relatedType')}</Label>
              <Select
                value={formData.related_type}
                onValueChange={(value) => setFormData({ ...formData, related_type: value, related_id: 'none' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('activities.noRelated')}</SelectItem>
                  {relatedTypes.map((type) => (
                    <SelectItem key={type} value={type}>{t(`activities.relatedTypes.${type}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('activities.fields.related')}</Label>
              <Select
                value={formData.related_id}
                onValueChange={(value) => setFormData({ ...formData, related_id: value })}
                disabled={formData.related_type === 'none'}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('activities.noRelated')}</SelectItem>
                  {selectedRelatedList.map((item) => (
                    <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="due_at">{t('activities.fields.dueAt')}</Label>
            <Input
              id="due_at"
              type="datetime-local"
              value={formData.due_at}
              onChange={(e) => setFormData({ ...formData, due_at: e.target.value })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? t('common.loading') : t('common.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
