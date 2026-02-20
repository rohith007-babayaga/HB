'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn } from '@/lib/auth/actions';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') ?? '/dashboard';
  const urlError = searchParams.get('error');
  const errorMsg = urlError === 'link_expired'
    ? 'Email link expired. Please sign in to receive a new one, or use your password.'
    : urlError === 'auth_callback'
      ? 'Could not complete sign in. Please try again.'
      : null;
  const [error, setError] = useState<string | null>(errorMsg);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      await signIn(email, password);
      router.push(redirectTo);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      const isFetchError = /fetch|network|failed to fetch/i.test(msg);
      setError(isFetchError
        ? 'Cannot reach Supabase. Replace placeholder values in .env.local with real credentials from Supabase Dashboard → Settings → API.'
        : msg.includes('Email not confirmed')
          ? 'Check your email and confirm your account first.'
          : msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-startup-static">
      <div className="w-full max-w-md scale-in rounded-2xl border border-slate-200/80 bg-white/95 shadow-xl backdrop-blur-sm p-8 space-y-8">
        <h1 className="text-2xl font-bold text-center bg-gradient-to-r from-primary-600 to-accent-violet bg-clip-text text-transparent">
          Sign In
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1 text-slate-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1 text-slate-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all outline-none"
            />
          </div>
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium shadow-lg shadow-primary-500/25 hover:bg-primary-700 hover:shadow-primary-500/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 transition-all"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-primary-600 hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-startup-static">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
