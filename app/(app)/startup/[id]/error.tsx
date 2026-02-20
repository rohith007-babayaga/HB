'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function StartupError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Startup page error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-6">
      <h2 className="text-xl font-semibold text-slate-800">Something went wrong</h2>
      <p className="text-slate-600 text-center max-w-md">
        We couldn&apos;t load this startup. Please try again or return to explore.
      </p>
      <div className="flex gap-4">
        <button
          onClick={reset}
          className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700"
        >
          Try again
        </button>
        <Link
          href="/explore"
          className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50"
        >
          Browse startups
        </Link>
      </div>
    </div>
  );
}
