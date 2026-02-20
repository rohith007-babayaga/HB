import { createClient } from '@/lib/supabase/server';

export async function getPitchDeckSignedUrl(path: string, expiresIn = 3600) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from('pitch-decks')
    .createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}
