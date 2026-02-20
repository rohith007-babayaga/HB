'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function uploadPitchDeck(startupId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const file = formData.get('file') as File;
  if (!file) throw new Error('No file provided');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
  const path = `${startupId}/deck.${ext}`;

  const { error } = await supabase.storage
    .from('pitch-decks')
    .upload(path, file, { upsert: true });

  if (error) throw error;

  await supabase
    .from('startups')
    .update({ pitch_deck_url: path })
    .eq('id', startupId)
    .eq('founder_id', user.id);

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
  return { path };
}

export async function uploadStartupImages(startupId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const files = formData.getAll('files') as File[];
  if (!files.length) throw new Error('No files provided');

  const { data: startup } = await supabase
    .from('startups')
    .select('images')
    .eq('id', startupId)
    .eq('founder_id', user.id)
    .single();

  const currentImages = (startup?.images ?? []) as string[];
  const newPaths: string[] = [];

  for (const file of files) {
    if (!file.size) continue;
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const path = `${startupId}/images/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from('pitch-decks')
      .upload(path, file, { upsert: false });
    if (!error) {
      newPaths.push(path);
    }
  }

  await supabase
    .from('startups')
    .update({ images: [...currentImages, ...newPaths] })
    .eq('id', startupId)
    .eq('founder_id', user.id);

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
  return { paths: newPaths };
}

export async function removeStartupImage(startupId: string, imagePath: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: startup } = await supabase
    .from('startups')
    .select('images')
    .eq('id', startupId)
    .eq('founder_id', user.id)
    .single();

  const images = (startup?.images ?? []) as string[];
  const updated = images.filter((p) => p !== imagePath);

  await supabase.storage.from('pitch-decks').remove([imagePath]);
  await supabase
    .from('startups')
    .update({ images: updated })
    .eq('id', startupId)
    .eq('founder_id', user.id);

  revalidatePath('/dashboard');
  revalidatePath(`/startup/${startupId}`);
}
