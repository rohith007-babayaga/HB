'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function expressInterest(startupId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('interests')
    .upsert({ startup_id: startupId, investor_id: user.id }, { onConflict: 'startup_id,investor_id' });

  if (error) throw error;
  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function removeInterest(startupId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  await supabase
    .from('interests')
    .delete()
    .eq('startup_id', startupId)
    .eq('investor_id', user.id);

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function followStartup(startupId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('follows')
    .upsert({ startup_id: startupId, user_id: user.id }, { onConflict: 'startup_id,user_id' });

  if (error) throw error;
  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function unfollowStartup(startupId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  await supabase
    .from('follows')
    .delete()
    .eq('startup_id', startupId)
    .eq('user_id', user.id);

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function bookmarkStartup(startupId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('bookmarks')
    .upsert({ startup_id: startupId, user_id: user.id }, { onConflict: 'startup_id,user_id' });

  if (error) throw error;
  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function removeBookmark(startupId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  await supabase
    .from('bookmarks')
    .delete()
    .eq('startup_id', startupId)
    .eq('user_id', user.id);

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}

export async function createContactRequest(startupId: string, message?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('contact_requests')
    .insert({
      startup_id: startupId,
      investor_id: user.id,
      message: message ?? null,
      status: 'pending',
    });

  // Duplicate request (already exists) - treat as success
  if (error?.code === '23505') {
    revalidatePath('/dashboard');
    revalidatePath(`/startup/${startupId}`);
    return;
  }
  if (error) throw error;

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}
