import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getUserRoles } from '@/lib/auth/get-user-roles';
import { PitchDeckLink } from '@/components/startup/pitch-deck-link';
import { StartupImagesGallery } from '@/components/startup/startup-images-gallery';
import { StartupActions } from '@/components/startup/startup-actions';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

export default async function StartupDetailPage({ params }: { params: Promise<{ id: string }> }) {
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
  const isInvestor = roles.includes('investor');
  const canViewPrivate = isFounder || isAdmin;

  const isInterested = user
    ? (await supabase
        .from('interests')
        .select('id')
        .eq('startup_id', id)
        .eq('investor_id', user.id)
        .single()).data != null
    : false;

  const canViewMedia =
    canViewPrivate ||
    startup.visibility === 'public' ||
    (isInvestor && isInterested);

  if (startup.visibility === 'private' && !canViewPrivate) {
    notFound();
  }

  const { count: interestCount } = await supabase
    .from('interests')
    .select('*', { count: 'exact', head: true })
    .eq('startup_id', id);

  const isBookmarked = user
    ? (await supabase
        .from('bookmarks')
        .select('id')
        .eq('startup_id', id)
        .eq('user_id', user.id)
        .single()).data != null
    : false;

  const isFollowing = user
    ? (await supabase
        .from('follows')
        .select('id')
        .eq('startup_id', id)
        .eq('user_id', user.id)
        .single()).data != null
    : false;

  const [{ data: founder }, { data: founderProfile }] = await Promise.all([
    supabase.from('users').select('full_name').eq('id', startup.founder_id).maybeSingle(),
    supabase.from('founder_profiles').select('linkedin_url').eq('user_id', startup.founder_id).maybeSingle(),
  ]);
  const founderLinkedinUrl = founderProfile?.linkedin_url ?? null;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{startup.name}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              {startup.industry} • {startup.stage}
              {startup.location && ` • ${startup.location}`}
            </p>
          </div>
          {user && (
            <StartupActions
              startupId={id}
              isFounder={isFounder}
              isInvestor={isInvestor}
              isInterested={!!isInterested}
              isBookmarked={!!isBookmarked}
              isFollowing={!!isFollowing}
              founderLinkedinUrl={founderLinkedinUrl}
            />
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="font-semibold">About</CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{startup.description ?? 'No description.'}</p>
            </CardContent>
          </Card>

          {startup.images && startup.images.length > 0 && canViewMedia && (
            <Card>
              <CardHeader className="font-semibold">Images</CardHeader>
              <CardContent>
                <StartupImagesGallery images={startup.images as string[]} />
              </CardContent>
            </Card>
          )}

          {startup.pitch_deck_url && canViewMedia && (
            <PitchDeckLink path={startup.pitch_deck_url} />
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="font-semibold">Details</CardHeader>
            <CardContent className="space-y-2">
              {startup.funding_ask && (
                <p>
                  <span className="text-slate-500">Funding ask:</span> $
                  {startup.funding_ask.toLocaleString()}
                </p>
              )}
              {startup.website && (
                <p>
                  <a
                    href={startup.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:underline"
                  >
                    Website
                  </a>
                </p>
              )}
              {founder?.full_name && (
                <p>
                  <span className="text-slate-500">Founder:</span> {founder.full_name}
                  {founderLinkedinUrl && (
                    <>
                      {' · '}
                      <a
                        href={founderLinkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:underline"
                      >
                        LinkedIn
                      </a>
                    </>
                  )}
                </p>
              )}
              <p>
                <span className="text-slate-500">Interest:</span> {interestCount ?? 0}
              </p>
            </CardContent>
          </Card>

          {isFounder && (
            <Link href={`/startup/${id}/edit`}>
              <button className="w-full py-2 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">
                Edit Startup
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
