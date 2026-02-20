'use server';

import { createClient } from '@/lib/supabase/server';
import { StartupStage, StartupVisibility } from '@/lib/types/database';
import { revalidatePath } from 'next/cache';

export async function createStartup(formData: {
  name: string;
  industry: string;
  stage: StartupStage;
  description?: string;
  funding_ask?: number;
  location?: string;
  website?: string;
  visibility?: StartupVisibility;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('startups')
    .insert({
      founder_id: user.id,
      ...formData,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath('/dashboard');
  return data;
}

export async function updateStartup(
  startupId: string,
  formData: Partial<{
    name: string;
    industry: string;
    stage: StartupStage;
    description: string;
    funding_ask: number;
    location: string;
    website: string;
    visibility: StartupVisibility;
  }>
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('startups')
    .update(formData)
    .eq('id', startupId);

  if (error) throw error;
  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function deleteStartup(startupId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('startups')
    .delete()
    .eq('id', startupId);

  if (error) throw error;
  revalidatePath('/dashboard');
}
