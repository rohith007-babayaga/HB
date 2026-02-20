import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StartupStage } from '@/lib/types/database';

interface FounderDashboardProps {
  userId: string;
}

export async function FounderDashboard({ userId }: FounderDashboardProps) {
  const supabase = await createClient();

  const { data: startups } = await supabase
    .from('startups')
    .select('*')
    .eq('founder_id', userId)
    .order('created_at', { ascending: false });

  const startupIds = (startups ?? []).map((s) => s.id);
  const { data: interestCounts } = startupIds.length > 0
    ? await supabase
        .from('interests')
        .select('startup_id')
        .in('startup_id', startupIds)
    : { data: [] };

  const countByStartup = (interestCounts ?? []).reduce(
    (acc: Record<string, number>, i) => {
      acc[i.startup_id] = (acc[i.startup_id] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const { data: founderProfile } = await supabase
    .from('founder_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  const profileFields = [
    founderProfile?.bio,
    founderProfile?.linkedin_url,
    founderProfile?.experience,
  ].filter(Boolean);
  const profileCompleteness = Math.round((profileFields.length / 3) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Founder Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Manage your startups and track investor interest
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Your Startups</p>
            <p className="text-2xl font-bold">{startups?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Interest</p>
            <p className="text-2xl font-bold">
              {Object.values(countByStartup).reduce((a, b) => a + b, 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Profile Completeness</p>
            <p className="text-2xl font-bold">{profileCompleteness}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">My Startups</h2>
        <Link href="/startup/new">
          <Button>Create Startup</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {startups?.map((startup) => (
          <Card key={startup.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-4">
              <div className="flex justify-between items-start">
                <div>
                  <Link
                    href={`/startup/${startup.id}`}
                    className="font-semibold text-primary-600 hover:underline"
                  >
                    {startup.name}
                  </Link>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {startup.industry} • {startup.stage}
                  </p>
                  <p className="text-sm mt-2 line-clamp-2">{startup.description}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-primary-600">
                    {countByStartup[startup.id] ?? 0}
                  </span>
                  <p className="text-xs text-slate-500">interests</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {(!startups || startups.length === 0) && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                You haven&apos;t created any startups yet
              </p>
              <Link href="/startup/new">
                <Button>Create Your First Startup</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
