import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Startup } from '@/lib/types/database';
import { InvestorStartupCard } from './investor-startup-card';
import {
  TrendingUp,
  Bookmark,
  Heart,
  Zap,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface InvestorDashboardProps {
  userId: string;
  recommendedStartups: Startup[];
}

function extractStartup(row: { startups?: unknown; startup?: unknown }): Startup | null {
  const s = row.startups ?? row.startup;
  if (!s || typeof s !== 'object') return null;
  const obj = Array.isArray(s) ? s[0] : s;
  if (!obj || typeof obj !== 'object' || !('id' in obj) || !('name' in obj)) return null;
  return obj as unknown as Startup;
}

export async function InvestorDashboard({
  userId,
  recommendedStartups,
}: InvestorDashboardProps) {
  const supabase = await createClient();

  const [bookmarksRes, interestsRes, contactRes] = await Promise.all([
    supabase.from('bookmarks').select('startup_id, startups(*)').eq('user_id', userId),
    supabase.from('interests').select('startup_id, startups(*)').eq('investor_id', userId),
    supabase.from('contact_requests').select('id, status').eq('investor_id', userId),
  ]);

  const bookmarks = bookmarksRes.data ?? [];
  const interests = interestsRes.data ?? [];
  const contactRequests = contactRes.data ?? [];

  const interestIds = new Set((interests as { startup_id: string }[]).map((i) => i.startup_id));
  const bookmarkIds = new Set((bookmarks as { startup_id: string }[]).map((b) => b.startup_id));
  const pendingContacts = (contactRequests as { status: string }[]).filter(
    (c) => c.status === 'pending'
  ).length;

  let interestStartups = (interests as { startups?: unknown; startup_id?: string }[])
    .map(extractStartup)
    .filter((s): s is Startup => s !== null);
  let bookmarkStartups = (bookmarks as { startups?: unknown; startup_id?: string }[])
    .map(extractStartup)
    .filter((s): s is Startup => s !== null);

  // Fallback: if join didn't return startup data, fetch by IDs
  const interestIdsArr = (interests as { startup_id: string }[]).map((i) => i.startup_id);
  const bookmarkIdsArr = (bookmarks as { startup_id: string }[]).map((b) => b.startup_id);
  const allIds = Array.from(new Set([...interestIdsArr, ...bookmarkIdsArr]));
  const needFallback = allIds.length > 0 && (interestStartups.length < interestIdsArr.length || bookmarkStartups.length < bookmarkIdsArr.length);
  if (needFallback) {
    const { data: fetchedStartups } = await supabase.from('startups').select('*').in('id', allIds);
    const byId = new Map((fetchedStartups ?? []).map((s) => [s.id, s as Startup]));
    interestStartups = interestIdsArr.map((id) => byId.get(id)).filter((s): s is Startup => !!s);
    bookmarkStartups = bookmarkIdsArr.map((id) => byId.get(id)).filter((s): s is Startup => !!s);
  }

  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 via-primary-600 to-accent-violet p-8 md:p-10 text-white shadow-xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-6 h-6" />
              <span className="text-sm font-medium text-white/90">Investor Dashboard</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">
              Discover your next investment
            </h1>
            <p className="mt-2 text-lg text-white/90 max-w-xl">
              Startups matched to your preferences are ready for your review.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white/15 backdrop-blur">
              <TrendingUp className="w-5 h-5 text-white/90" />
              <div>
                <p className="text-2xl font-bold">{recommendedStartups.length}</p>
                <p className="text-xs text-white/80">Recommended</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white/15 backdrop-blur">
              <Heart className="w-5 h-5 text-white/90" />
              <div>
                <p className="text-2xl font-bold">{interestIds.size}</p>
                <p className="text-xs text-white/80">Interests</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white/15 backdrop-blur">
              <Bookmark className="w-5 h-5 text-white/90" />
              <div>
                <p className="text-2xl font-bold">{bookmarkIds.size}</p>
                <p className="text-xs text-white/80">Bookmarks</p>
              </div>
            </div>
            {pendingContacts > 0 && (
              <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-amber-500/30 backdrop-blur">
                <Zap className="w-5 h-5 text-amber-200" />
                <div>
                  <p className="text-2xl font-bold">{pendingContacts}</p>
                  <p className="text-xs text-amber-100">Pending contacts</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommended for You */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-600" />
            Recommended for You
          </h2>
          <Link
            href="/explore"
            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {recommendedStartups.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recommendedStartups.slice(0, 6).map((startup) => (
              <InvestorStartupCard
                key={startup.id}
                startup={startup}
                isInterested={interestIds.has(startup.id)}
                isBookmarked={bookmarkIds.has(startup.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed border-2 border-slate-200">
            <CardContent className="py-12 text-center">
              <p className="text-slate-600 mb-4">
                Complete your investor profile to get personalized recommendations
              </p>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
              >
                Browse Startups <ArrowRight className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Interests Expressed */}
      {interestStartups.length > 0 && (
        <section>
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
            <Heart className="w-5 h-5 text-rose-500" />
            Your Interests
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {interestStartups.map((startup) => (
              <InvestorStartupCard
                key={startup.id}
                startup={startup}
                isInterested
                isBookmarked={bookmarkIds.has(startup.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Bookmarked */}
      <section>
        <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
          <Bookmark className="w-5 h-5 text-amber-500" />
          Bookmarked
        </h2>
        {bookmarkStartups.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bookmarkStartups.map((startup) => (
              <InvestorStartupCard
                key={startup.id}
                startup={startup}
                isInterested={interestIds.has(startup.id)}
                isBookmarked
              />
            ))}
          </div>
        ) : (
          <Card className="border-slate-200/80">
            <CardContent className="py-10 text-center">
              <Bookmark className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="text-slate-600 mb-4">No bookmarks yet</p>
              <p className="text-sm text-slate-500 mb-4">
                Bookmark startups to keep track of opportunities you like
              </p>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-100 text-slate-700 font-medium hover:bg-slate-200 transition-colors"
              >
                Explore Startups <ArrowRight className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>
        )}
      </section>

      {/* CTA */}
      <div className="flex justify-center pt-4">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40 hover:-translate-y-0.5 transition-all"
        >
          Browse All Startups <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
