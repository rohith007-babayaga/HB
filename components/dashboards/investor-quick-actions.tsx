'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import {
  expressInterest,
  removeInterest,
  bookmarkStartup,
  removeBookmark,
} from '@/lib/actions/engagement';

interface InvestorQuickActionsProps {
  startupId: string;
  isInterested: boolean;
  isBookmarked: boolean;
}

export function InvestorQuickActions({
  startupId,
  isInterested,
  isBookmarked,
}: InvestorQuickActionsProps) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      <form
        action={() =>
          startTransition(() =>
            isInterested ? removeInterest(startupId) : expressInterest(startupId)
          )
        }
      >
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 transition-all shadow-sm hover:shadow"
        >
          {isInterested ? '✓ Interested' : 'Express Interest'}
        </button>
      </form>
      <form
        action={() =>
          startTransition(() =>
            isBookmarked ? removeBookmark(startupId) : bookmarkStartup(startupId)
          )
        }
      >
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 transition-all"
        >
          {isBookmarked ? '✓ Bookmarked' : 'Bookmark'}
        </button>
      </form>
      <Link
        href={`/startup/${startupId}`}
        className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
      >
        View details →
      </Link>
    </div>
  );
}
