import { createClient } from '@/lib/supabase/server';
import { createDefaultPipeline as createDefaultPipelineWithStages } from '@/queries/crm/pipelines';

export interface CreateCompanyData {
  name: string;
  slug: string;
  default_currency?: string;
  timezone?: string;
}

export interface CreateProfileData {
  user_id: string;
  full_name: string;
  timezone?: string;
  locale?: 'en' | 'tr' | 'de' | 'es';
}

export async function checkSlugAvailability(slug: string): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('companies')
    .select('id')
    .eq('slug', slug)
    .single();

  return error !== null || data === null;
}

export async function createProfile(data: CreateProfileData): Promise<string> {
  const supabase = await createClient();
  const avatarInitials = data.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const { data: profile, error } = await supabase
    .from('profiles')
    .upsert({
      user_id: data.user_id,
      full_name: data.full_name,
      timezone: data.timezone || 'UTC',
      locale: data.locale || 'en',
      avatar_initials: avatarInitials,
    } as any, { onConflict: 'user_id' })
    .select('id')
    .single();

  if (error) {
    throw new Error(`Failed to create profile: ${error.message}`);
  }

  return (profile as any).id;
}

export async function createCompany(
  data: CreateCompanyData,
  userId: string
): Promise<string> {
  const supabase = await createClient();

  const { data: companyId, error } = await (supabase as any).rpc(
    'create_company_with_admin',
    {
      p_name: data.name,
      p_slug: data.slug,
      p_default_currency: data.default_currency || 'USD',
      p_timezone: data.timezone || 'UTC',
      p_user_id: userId,
    }
  );

  if (error || !companyId) {
    throw new Error(`Failed to create company: ${error?.message || 'unknown error'}`);
  }

  return companyId as string;
}

export async function createDefaultPipeline(
  companyId: string,
  userId: string,
  pipelineName: string
): Promise<string> {
  const pipeline = await createDefaultPipelineWithStages(
    companyId,
    userId,
    pipelineName
  );
  return pipeline.id;
}

export async function completeOnboarding(
  userId: string,
  _companyId: string
): Promise<void> {
  // Mark onboarding as complete
  // This could be stored in user metadata or profile
  const supabase = await createClient();

  // Using raw query to avoid type issues with generated types
  const { error } = await (supabase as any)
    .from('profiles')
    .update({ updated_at: new Date().toISOString() })
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Failed to complete onboarding: ${error.message}`);
  }
}
