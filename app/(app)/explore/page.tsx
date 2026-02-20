import { createClient } from '@/lib/supabase/server';
import { StartupCard } from '@/components/startup/startup-card';
import { ExploreFilters } from '@/components/startup/explore-filters';

const ITEMS_PER_PAGE = 12;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; industry?: string; stage?: string; location?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? '1'));
  const offset = (page - 1) * ITEMS_PER_PAGE;

  const supabase = await createClient();

  let query = supabase
    .from('startups')
    .select('*', { count: 'exact' })
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })
    .range(offset, offset + ITEMS_PER_PAGE - 1);

  if (params.industry) query = query.eq('industry', params.industry);
  if (params.stage) query = query.eq('stage', params.stage);
  if (params.location) query = query.ilike('location', `%${params.location}%`);

  const { data: startups, count } = await query;

  const totalPages = count ? Math.ceil(count / ITEMS_PER_PAGE) : 1;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Explore Startups</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Discover startups across industries and stages
        </p>
      </div>

      <ExploreFilters />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(startups ?? []).map((startup) => (
          <StartupCard key={startup.id} startup={startup} />
        ))}
      </div>

      {(!startups || startups.length === 0) && (
        <p className="text-center text-slate-600 py-12">No startups found</p>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/explore?page=${p}${params.industry ? `&industry=${params.industry}` : ''}${params.stage ? `&stage=${params.stage}` : ''}${params.location ? `&location=${params.location}` : ''}`}
              className={`px-3 py-1 rounded ${
                p === page ? 'bg-primary-600 text-white' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300'
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
