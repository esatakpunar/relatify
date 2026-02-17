'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SettingsNav } from '@/components/settings/settings-nav';
import type { PipelineWithStages, PipelineStage } from '@/types/crm/pipelines';

export default function PipelineSettingsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [pipelines, setPipelines] = useState<PipelineWithStages[]>([]);
  const [newPipelineName, setNewPipelineName] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/settings/pipelines');
      if (!response.ok) throw new Error('Failed to fetch pipelines');
      const data = (await response.json()) as PipelineWithStages[];
      setPipelines(data);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const createPipeline = async () => {
    try {
      const response = await fetch('/api/settings/pipelines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newPipelineName }),
      });

      if (!response.ok) throw new Error('Failed to create pipeline');

      setNewPipelineName('');
      toast.success(t('settings.saved'));
      await load();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const renamePipeline = async (pipelineId: string, name: string) => {
    const response = await fetch(`/api/settings/pipelines/${pipelineId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      throw new Error('Failed to rename pipeline');
    }
  };

  const setDefault = async (pipelineId: string) => {
    try {
      const response = await fetch(`/api/settings/pipelines/${pipelineId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_default: true }),
      });

      if (!response.ok) throw new Error('Failed to set default');

      toast.success(t('settings.saved'));
      await load();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const deletePipeline = async (pipelineId: string) => {
    try {
      const response = await fetch(`/api/settings/pipelines/${pipelineId}`, { method: 'DELETE' });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Failed to delete pipeline');

      toast.success(t('settings.saved'));
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('common.error');
      toast.error(message);
    }
  };

  const addStage = async (pipelineId: string, stages: PipelineStage[]) => {
    try {
      const response = await fetch(`/api/settings/pipelines/${pipelineId}/stages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: t('pipelines.newStage'),
          position: stages.length + 1,
          type: 'open',
        }),
      });

      if (!response.ok) throw new Error('Failed to create stage');
      await load();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const renameStage = async (stageId: string, name: string) => {
    const response = await fetch(`/api/settings/pipelines/stages/${stageId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      const body = await response.json();
      throw new Error(body.error || 'Failed to rename stage');
    }
  };

  const moveStage = async (pipelineId: string, stageIds: string[]) => {
    const response = await fetch(`/api/settings/pipelines/${pipelineId}/stages/reorder`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage_ids: stageIds }),
    });

    if (!response.ok) {
      throw new Error('Failed to reorder stages');
    }
  };

  const deleteStage = async (stageId: string) => {
    try {
      const response = await fetch(`/api/settings/pipelines/stages/${stageId}`, { method: 'DELETE' });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Failed to delete stage');
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('common.error');
      toast.error(message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t('settings.tabs.pipelines')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('settings.descriptions.pipelines')}</p>
      </div>

      <SettingsNav />

      <div className="rounded-xl border border-border/80 bg-card/80 p-5 shadow-sm">
        <h2 className="text-lg font-semibold">{t('pipelines.createPipeline')}</h2>
        <div className="mt-3 flex flex-col gap-2 md:flex-row">
          <Input
            value={newPipelineName}
            onChange={(event) => setNewPipelineName(event.target.value)}
            placeholder={t('pipelines.pipelineName')}
          />
          <Button onClick={() => void createPipeline()} disabled={!newPipelineName}>
            {t('common.create')}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-border/80 bg-card/80 p-6 text-sm text-muted-foreground shadow-sm">{t('common.loading')}</div>
      ) : (
        <div className="space-y-4">
          {pipelines.map((pipeline) => (
            <div key={pipeline.id} className="rounded-xl border border-border/80 bg-card/80 p-5 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <Input
                    defaultValue={pipeline.name}
                    onBlur={(event) => {
                      const nextName = event.target.value.trim();
                      if (nextName && nextName !== pipeline.name) {
                        void renamePipeline(pipeline.id, nextName)
                          .then(load)
                          .catch(() => toast.error(t('common.error')));
                      }
                    }}
                  />
                  {pipeline.is_default && (
                    <p className="mt-1 text-xs text-muted-foreground">{t('pipelines.defaultPipeline')}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => void setDefault(pipeline.id)}>
                    {t('pipelines.setDefault')}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => void deletePipeline(pipeline.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {pipeline.stages.map((stage, index) => (
                  <div key={stage.id} className="flex items-center gap-2">
                    <Input
                      defaultValue={stage.name}
                      onBlur={(event) => {
                        const nextName = event.target.value.trim();
                        if (nextName && nextName !== stage.name) {
                          void renameStage(stage.id, nextName)
                            .then(load)
                            .catch((error) => toast.error(error instanceof Error ? error.message : t('common.error')));
                        }
                      }}
                    />

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={index === 0}
                      onClick={() => {
                        const next = [...pipeline.stages];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        void moveStage(pipeline.id, next.map((item) => item.id))
                          .then(load)
                          .catch(() => toast.error(t('common.error')));
                      }}
                    >
                      ↑
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={index === pipeline.stages.length - 1}
                      onClick={() => {
                        const next = [...pipeline.stages];
                        [next[index + 1], next[index]] = [next[index], next[index + 1]];
                        void moveStage(pipeline.id, next.map((item) => item.id))
                          .then(load)
                          .catch(() => toast.error(t('common.error')));
                      }}
                    >
                      ↓
                    </Button>

                    <Button variant="ghost" size="icon" onClick={() => void deleteStage(stage.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button className="mt-3" variant="outline" onClick={() => void addStage(pipeline.id, pipeline.stages)}>
                {t('pipelines.addStage')}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
