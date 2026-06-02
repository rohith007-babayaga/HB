import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-startup-static">
        <div className="max-w-xl text-center space-y-6 p-6 rounded-2xl border border-amber-200 bg-amber-50/90 shadow-lg backdrop-blur scale-in">
          <h1 className="text-xl font-semibold text-amber-800">
            Supabase configuration required
          </h1>
          <p className="text-slate-600">
            Create <code className="px-1.5 py-0.5 rounded bg-slate-200 text-sm">.env.local</code> with:
          </p>
          <pre className="text-left text-sm p-4 rounded-lg bg-slate-900 text-slate-100 overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key`}
          </pre>
          <p className="text-sm text-slate-500">
            Get these from{' '}
            <a
              href="https://supabase.com/dashboard/project/_/settings/api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:underline"
            >
              Supabase Dashboard → Settings → API
            </a>
          </p>
        </div>
      </div>
    );
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect('/dashboard');
  } catch {
    // Supabase unreachable — show landing page anyway
  }

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-8 overflow-hidden bg-startup">
      {/* Floating orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary-300/30 blur-3xl floating-orb" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-accent-violet/20 blur-3xl floating-orb" style={{ animationDelay: '-2s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full bg-amber-200/25 blur-3xl floating-orb" style={{ animationDelay: '-4s' }} />
      </div>

      <div className="relative z-10 max-w-2xl text-center space-y-10">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary-600 via-accent-violet to-primary-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient opacity-0 animate-in">
          HB Ecosystem
        </h1>
        <p className="text-xl text-slate-700 opacity-0 animate-in animate-in-delay-1">
          Connect founders, investors, and community. AngelList-style discovery meets TEDx-style events.
        </p>
        <div className="flex flex-wrap gap-4 justify-center opacity-0 animate-in animate-in-delay-2">
          <Link
            href="/login"
            className="px-8 py-3.5 rounded-xl bg-primary-600 text-white font-semibold shadow-lg shadow-primary-500/30 hover:bg-primary-700 hover:shadow-primary-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-8 py-3.5 rounded-xl bg-white/90 text-slate-800 font-semibold border-2 border-slate-200 shadow-lg hover:bg-white hover:border-primary-300 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}