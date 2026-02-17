import { createClient } from '@/lib/supabase/server';
import { getInitials } from '@/lib/utils';
import type { CompanySettings, ProfileSettings } from '@/types/settings';

export async function getCompanySettings(companyId: string): Promise<CompanySettings | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('companies')
    .select('id, name, slug, default_currency, timezone')
    .eq('id', companyId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as CompanySettings;
}

export async function updateCompanySettings(
  companyId: string,
  payload: Partial<Pick<CompanySettings, 'name' | 'slug' | 'default_currency' | 'timezone'>>
): Promise<CompanySettings> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('companies')
    .update(payload as never)
    .eq('id', companyId)
    .select('id, name, slug, default_currency, timezone')
    .single();

  if (error || !data) {
    throw new Error(`Failed to update company settings: ${error?.message || 'unknown error'}`);
  }

  return data as CompanySettings;
}

export async function getProfileSettings(userId: string): Promise<ProfileSettings | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, full_name, avatar_initials, timezone, locale, email')
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as ProfileSettings;
}

export async function updateProfileSettings(
  userId: string,
  payload: Partial<Pick<ProfileSettings, 'full_name' | 'timezone' | 'locale'>>
): Promise<ProfileSettings> {
  const supabase = await createClient();

  const nextPayload = {
    ...payload,
    avatar_initials: payload.full_name ? getInitials(payload.full_name) : undefined,
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(nextPayload as never)
    .eq('user_id', userId)
    .select('user_id, full_name, avatar_initials, timezone, locale, email')
    .single();

  if (error || !data) {
    throw new Error(`Failed to update profile settings: ${error?.message || 'unknown error'}`);
  }

  return data as ProfileSettings;
}
