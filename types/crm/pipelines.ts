export type PipelineStageType = 'open' | 'won' | 'lost';

export interface Pipeline {
  id: string;
  company_id: string;
  name: string;
  is_default: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PipelineStage {
  id: string;
  company_id: string;
  pipeline_id: string;
  name: string;
  position: number;
  type: PipelineStageType;
  created_at: string;
  updated_at: string;
}

export interface PipelineWithStages extends Pipeline {
  stages: PipelineStage[];
}

export interface PipelineInsert {
  company_id: string;
  name: string;
  is_default?: boolean;
  created_by: string;
}

export interface PipelineUpdate {
  name?: string;
  is_default?: boolean;
}

export interface StageInsert {
  company_id: string;
  pipeline_id: string;
  name: string;
  position: number;
  type: PipelineStageType;
}

export interface StageUpdate {
  name?: string;
  position?: number;
  type?: PipelineStageType;
}
