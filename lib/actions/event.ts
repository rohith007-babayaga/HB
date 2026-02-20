'use server';

import { createClient } from '@/lib/supabase/server';
import { EventType } from '@/lib/types/database';
import { revalidatePath } from 'next/cache';

export async function createEvent(formData: {
  title: string;
  type: EventType;
  location?: string;
  event_date: string;
  description?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('events')
    .insert({
      ...formData,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath('/dashboard');
  revalidatePath('/admin');
  return data;
}

export async function rsvpEvent(eventId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('event_rsvps')
    .upsert({ event_id: eventId, user_id: user.id }, { onConflict: 'event_id,user_id' });

  if (error) throw error;
  revalidatePath('/dashboard');
}

export async function cancelRsvp(eventId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  await supabase
    .from('event_rsvps')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', user.id);

  revalidatePath('/dashboard');
}
