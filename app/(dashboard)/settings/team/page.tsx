'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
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
import { SettingsNav } from '@/components/settings/settings-nav';
import type { TeamInvitation, TeamMember, TeamRole } from '@/types/settings';

interface TeamResponse {
  members: TeamMember[];
  invitations: TeamInvitation[];
  currentUserRole: TeamRole;
}

export default function TeamSettingsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<TeamRole>('member');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRole>('member');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/settings/team');
      if (!response.ok) throw new Error('Failed to load team settings');
      const data = (await response.json()) as TeamResponse;
      setMembers(data.members);
      setInvitations(data.invitations);
      setCurrentUserRole(data.currentUserRole);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const invite = async () => {
    try {
      const response = await fetch('/api/settings/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          role: inviteRole,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || 'Failed to invite member');
      }

      setInviteEmail('');
      toast.success(t('team.inviteSuccess'));
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('common.error');
      toast.error(message);
    }
  };

  const changeRole = async (memberId: string, role: TeamRole) => {
    try {
      const response = await fetch(`/api/settings/team/${memberId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) throw new Error('Failed to update role');
      toast.success(t('team.roleUpdated'));
      await load();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const remove = async (memberId: string) => {
    try {
      const response = await fetch(`/api/settings/team/${memberId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to remove member');
      toast.success(t('team.memberRemoved'));
      await load();
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t('settings.tabs.team')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('settings.descriptions.team')}</p>
      </div>

      <SettingsNav />

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-6 text-sm text-muted-foreground shadow-sm">{t('common.loading')}</div>
      ) : (
        <>
          <div className="rounded-xl border border-border/80 bg-card/80 p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{t('team.members')}</h2>
            <div className="mt-4 space-y-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col gap-2 rounded-lg border border-border/80 bg-background/70 p-3 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium">{member.full_name}</p>
                    <p className="text-sm text-muted-foreground">{member.email || member.user_id}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Select
                      value={member.role}
                      disabled={currentUserRole !== 'admin'}
                      onValueChange={(value) => void changeRole(member.id, value as TeamRole)}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">{t('team.roles.admin')}</SelectItem>
                        <SelectItem value="member">{t('team.roles.member')}</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={currentUserRole !== 'admin'}
                      onClick={() => void remove(member.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border/80 bg-card/80 p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{t('team.inviteMember')}</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <Input
                type="email"
                value={inviteEmail}
                placeholder={t('team.emailPlaceholder')}
                onChange={(event) => setInviteEmail(event.target.value)}
                disabled={currentUserRole !== 'admin'}
              />

              <Select
                value={inviteRole}
                onValueChange={(value) => setInviteRole(value as TeamRole)}
                disabled={currentUserRole !== 'admin'}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">{t('team.roles.member')}</SelectItem>
                  <SelectItem value="admin">{t('team.roles.admin')}</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={() => void invite()} disabled={currentUserRole !== 'admin' || !inviteEmail}>
                {t('team.invite')}
              </Button>
            </div>

            {currentUserRole !== 'admin' && (
              <p className="mt-3 text-sm text-muted-foreground">{t('settings.adminOnly')}</p>
            )}
          </div>

          <div className="rounded-xl border border-border/80 bg-card/80 p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{t('team.pendingInvites')}</h2>
            <div className="mt-4 space-y-2">
              {invitations.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('team.noPendingInvites')}</p>
              ) : (
                invitations.map((invite) => (
                  <div key={invite.id} className="rounded-lg border border-border/80 bg-background/70 p-3">
                    <p className="font-medium">{invite.email}</p>
                    <p className="text-sm text-muted-foreground">{t(`team.roles.${invite.role}`)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
