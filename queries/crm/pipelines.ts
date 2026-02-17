import { createClient } from '@/lib/supabase/server';
import type {
  Pipeline,
  PipelineWithStages,
  PipelineInsert,
  PipelineUpdate,
  PipelineStage,
  StageInsert,
  StageUpdate,
} from '@/types/crm/pipelines';

export async function getPipelines(companyId: string): Promise<Pipeline[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('crm_pipelines')
    .select('*')
    .eq('company_id', companyId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch pipelines: ${error.message}`);
  }

  return (data as Pipeline[]) || [];
}

export async function getPipelineWithStages(
  pipelineId: string,
  companyId: string
): Promise<PipelineWithStages | null> {
  const supabase = await createClient();

  const { data: pipeline, error: pipelineError } = await supabase
    .from('crm_pipelines')
    .select('*')
    .eq('id', pipelineId)
    .eq('company_id', companyId)
    .single();

  if (pipelineError || !pipeline) {
    return null;
  }

  const { data: stages, error: stagesError } = await supabase
    .from('crm_pipeline_stages')
    .select('*')
    .eq('company_id', companyId)
    .eq('pipeline_id', pipelineId)
    .order('position', { ascending: true });

  if (stagesError) {
    throw new Error(`Failed to fetch stages: ${stagesError.message}`);
  }

  return {
    ...(pipeline as Pipeline),
    stages: (stages as PipelineStage[]) || [],
  };
}

export async function createPipeline(data: PipelineInsert): Promise<Pipeline> {
  const supabase = await createClient();

  if (data.is_default) {
    await supabase
      .from('crm_pipelines')
      .update({ is_default: false } as never)
      .eq('company_id', data.company_id);
  }

  const { data: pipeline, error } = await supabase
    .from('crm_pipelines')
    .insert({
      ...data,
      is_default: data.is_default ?? false,
    } as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create pipeline: ${error.message}`);
  }

  return pipeline as Pipeline;
}

export async function updatePipeline(
  id: string,
  companyId: string,
  data: PipelineUpdate
): Promise<Pipeline> {
  const supabase = await createClient();

  if (data.is_default) {
    await supabase
      .from('crm_pipelines')
      .update({ is_default: false } as never)
      .eq('company_id', companyId)
      .neq('id', id);
  }

  const { data: pipeline, error } = await supabase
    .from('crm_pipelines')
    .update(data as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update pipeline: ${error.message}`);
  }

  return pipeline as Pipeline;
}

export async function createStage(data: StageInsert): Promise<PipelineStage> {
  const supabase = await createClient();

  const { data: stage, error } = await supabase
    .from('crm_pipeline_stages')
    .insert(data as never)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create stage: ${error.message}`);
  }

  return stage as PipelineStage;
}

export async function updateStage(
  id: string,
  companyId: string,
  data: StageUpdate
): Promise<PipelineStage> {
  const supabase = await createClient();

  const { data: stage, error } = await supabase
    .from('crm_pipeline_stages')
    .update(data as never)
    .eq('id', id)
    .eq('company_id', companyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update stage: ${error.message}`);
  }

  return stage as PipelineStage;
}

export async function reorderStages(
  companyId: string,
  pipelineId: string,
  stageIds: string[]
): Promise<void> {
  const supabase = await createClient();

  await Promise.all(
    stageIds.map((stageId, index) =>
      supabase
        .from('crm_pipeline_stages')
        .update({ position: index + 1 } as never)
        .eq('id', stageId)
        .eq('company_id', companyId)
        .eq('pipeline_id', pipelineId)
    )
  );
}

export async function deletePipeline(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { count: dealCount, error: countError } = await supabase
    .from('crm_deals')
    .select('id', { count: 'exact', head: true })
    .eq('company_id', companyId)
    .eq('pipeline_id', id);

  if (countError) {
    throw new Error(`Failed to validate pipeline delete: ${countError.message}`);
  }

  if ((dealCount || 0) > 0) {
    throw new Error('Cannot delete pipeline with existing deals');
  }

  const { error } = await supabase
    .from('crm_pipelines')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete pipeline: ${error.message}`);
  }
}

export async function deleteStage(
  id: string,
  companyId: string
): Promise<void> {
  const supabase = await createClient();

  const { data: stage, error: stageError } = await supabase
    .from('crm_pipeline_stages')
    .select('id, pipeline_id, type')
    .eq('id', id)
    .eq('company_id', companyId)
    .single();

  if (stageError || !stage) {
    throw new Error('Stage not found');
  }

  if ((stage as PipelineStage).type === 'won' || (stage as PipelineStage).type === 'lost') {
    throw new Error('Cannot delete won/lost stages');
  }

  const { count: dealCount, error: dealCountError } = await supabase
    .from('crm_deals')
    .select('id', { count: 'exact', head: true })
    .eq('company_id', companyId)
    .eq('stage_id', id);

  if (dealCountError) {
    throw new Error(`Failed to validate stage delete: ${dealCountError.message}`);
  }

  if ((dealCount || 0) > 0) {
    throw new Error('Cannot delete stage with existing deals');
  }

  const { error } = await supabase
    .from('crm_pipeline_stages')
    .delete()
    .eq('id', id)
    .eq('company_id', companyId);

  if (error) {
    throw new Error(`Failed to delete stage: ${error.message}`);
  }

  const { data: remainingStages } = await supabase
    .from('crm_pipeline_stages')
    .select('id')
    .eq('company_id', companyId)
    .eq('pipeline_id', (stage as PipelineStage).pipeline_id)
    .order('position', { ascending: true });

  if (remainingStages && remainingStages.length > 0) {
    await reorderStages(
      companyId,
      (stage as PipelineStage).pipeline_id,
      remainingStages.map((item: { id: string }) => item.id)
    );
  }
}

export async function createDefaultPipeline(
  companyId: string,
  userId: string,
  name: string = 'Sales Pipeline'
): Promise<PipelineWithStages> {
  const pipeline = await createPipeline({
    company_id: companyId,
    created_by: userId,
    name,
    is_default: true,
  });

  const stageDefs: Array<{ name: string; type: 'open' | 'won' | 'lost' }> = [
    { name: 'Qualification', type: 'open' },
    { name: 'Proposal', type: 'open' },
    { name: 'Negotiation', type: 'open' },
    { name: 'Won', type: 'won' },
    { name: 'Lost', type: 'lost' },
  ];

  const stages: PipelineStage[] = [];

  for (let i = 0; i < stageDefs.length; i += 1) {
    const stage = await createStage({
      company_id: companyId,
      pipeline_id: pipeline.id,
      name: stageDefs[i].name,
      type: stageDefs[i].type,
      position: i + 1,
    });
    stages.push(stage);
  }

  return {
    ...pipeline,
    stages,
  };
}
