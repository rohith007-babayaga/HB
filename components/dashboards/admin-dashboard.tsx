import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';

export async function AdminDashboard() {
  const supabase = await createClient();

  const { count: userCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true });

  const { count: startupCount } = await supabase
    .from('startups')
    .select('*', { count: 'exact', head: true });

  const { count: eventCount } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true });

  const { data: recentStartups } = await supabase
    .from('startups')
    .select('id, name, industry, stage, visibility, created_at')
    .order('created_at', { ascending: false })
    .limit(10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-amber-600">Admin Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Overview and moderation
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Users</p>
            <p className="text-2xl font-bold">{userCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Startups</p>
            <p className="text-2xl font-bold">{startupCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Total Events</p>
            <p className="text-2xl font-bold">{eventCount ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-4">Recent Startups</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left py-2">Name</th>
                <th className="text-left py-2">Industry</th>
                <th className="text-left py-2">Stage</th>
                <th className="text-left py-2">Visibility</th>
                <th className="text-left py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {(recentStartups ?? []).map((s) => (
                <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2">
                    <Link
                      href={`/startup/${s.id}`}
                      className="text-primary-600 hover:underline"
                    >
                      {s.name}
                    </Link>
                  </td>
                  <td className="py-2">{s.industry}</td>
                  <td className="py-2">{s.stage}</td>
                  <td className="py-2">{s.visibility}</td>
                  <td className="py-2">{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
