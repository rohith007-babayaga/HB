import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getUserRoles } from '@/lib/auth/get-user-roles';
import { StartupMediaUpload } from '@/components/startup/startup-media-upload';

export default async function StartupEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const roles = await getUserRoles();

  const { data: startup } = await supabase
    .from('startups')
    .select('*')
    .eq('id', id)
    .single();

  if (!startup) notFound();
  const isFounder = startup.founder_id === user?.id;
  const isAdmin = roles.includes('admin');
  if (!isFounder && !isAdmin) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Edit Startup: {startup.name}</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Upload pitch deck and images
        </p>
      </div>
      <StartupMediaUpload
        startupId={id}
        pitchDeckUrl={startup.pitch_deck_url}
      />
    </div>
  );
}
