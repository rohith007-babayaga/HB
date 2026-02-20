import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { EventRSVPButton } from '@/components/event/event-rsvp-button';

interface CommunityDashboardProps {
  userId: string;
}

export async function CommunityDashboard({ userId }: CommunityDashboardProps) {
  const supabase = await createClient();

  const { data: follows } = await supabase
    .from('follows')
    .select(`
      startup_id,
      startups(*)
    `)
    .eq('user_id', userId);

  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select(`
      startup_id,
      startups(*)
    `)
    .eq('user_id', userId);

  const { data: events } = await supabase
    .from('events')
    .select('*')
    .gte('event_date', new Date().toISOString())
    .order('event_date', { ascending: true })
    .limit(5);

  const { data: rsvps } = await supabase
    .from('event_rsvps')
    .select('event_id')
    .eq('user_id', userId);

  const rsvpIds = new Set((rsvps ?? []).map((r) => r.event_id));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Community Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Explore startups and join events
        </p>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-4">Following</h2>
        <div className="grid gap-4">
          {(follows ?? [])
            .filter((f) => f.startups)
            .map((f) => {
              const s = Array.isArray(f.startups) ? f.startups[0] : f.startups;
              return (
                <Card key={f.startup_id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-4">
                    <Link
                      href={`/startup/${f.startup_id}`}
                      className="font-semibold text-primary-600 hover:underline"
                    >
                      {(s as { name?: string })?.name}
                    </Link>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {(s as { industry?: string })?.industry}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          {(!follows || follows.length === 0) && (
            <p className="text-slate-600">You&apos;re not following any startups yet</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Upcoming Events (Placeholder)</h2>
        <div className="grid gap-4">
          {(events ?? []).map((event) => (
            <Card key={event.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <p className="font-semibold">{event.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {event.type} • {new Date(event.event_date).toLocaleDateString()} • {event.location}
                </p>
                <div className="mt-2">
                  <EventRSVPButton
                    eventId={event.id}
                    hasRsvped={rsvpIds.has(event.id)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
          {(!events || events.length === 0) && (
            <p className="text-slate-600">No upcoming events</p>
          )}
        </div>
      </section>

      <div className="flex justify-center">
        <Link href="/explore">
          <button className="px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700">
            Explore Startups
          </button>
        </Link>
      </div>
    </div>
  );
}
