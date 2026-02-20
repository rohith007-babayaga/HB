import { createClient } from '@/lib/supabase/server';
import { Startup } from '@/lib/types/database';

/**
 * Rule-based startup recommendation for investors.
 * Matches investor preferences (industry, stage) with startups.
 * Designed to be replaceable with ML model later.
 */
export async function getRecommendedStartups(userId: string): Promise<Startup[]> {
  const supabase = await createClient();

  const { data: investorProfile } = await supabase
    .from('investor_profiles')
    .select('preferred_industries, preferred_stages')
    .eq('user_id', userId)
    .single();

  if (!investorProfile) {
    return getPopularStartups(10);
  }

  const industries = investorProfile.preferred_industries ?? [];
  const stages = investorProfile.preferred_stages ?? [];

  let query = supabase
    .from('startups')
    .select('*')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })
    .limit(50);

  // Filter by preferred industries if specified
  if (industries.length > 0) {
    query = query.in('industry', industries);
  }

  // Filter by preferred stages if specified
  if (stages.length > 0) {
    query = query.in('stage', stages);
  }

  const { data: startups, error } = await query;

  if (error) throw error;

  // Simple scoring: boost startups that match both industry and stage
  if (startups && (industries.length > 0 || stages.length > 0)) {
    return startups
      .map((s: Startup & { _score?: number }) => {
        let score = 0;
        if (industries.length > 0 && industries.includes(s.industry)) score += 2;
        if (stages.length > 0 && stages.includes(s.stage)) score += 2;
        return { ...s, _score: score };
      })
      .sort((a: { _score?: number }, b: { _score?: number }) => (b._score ?? 0) - (a._score ?? 0))
      .slice(0, 20)
      .map(({ _score, ...s }) => s);
  }

  return startups ?? [];
}

/** Fallback: return popular/public startups for users without investor profile */
async function getPopularStartups(limit: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('startups')
    .select('*')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}
