'use client';

import { useTransition } from 'react';
import {
  expressInterest,
  removeInterest,
  bookmarkStartup,
  removeBookmark,
  followStartup,
  unfollowStartup,
  createContactRequest,
} from '@/lib/actions/engagement';
import { Button } from '@/components/ui/button';

interface StartupActionsProps {
  startupId: string;
  isFounder: boolean;
  isInvestor: boolean;
  isInterested: boolean;
  isBookmarked: boolean;
  isFollowing: boolean;
  founderLinkedinUrl?: string | null;
}

export function StartupActions({
  startupId,
  isFounder,
  isInvestor,
  isInterested,
  isBookmarked,
  isFollowing,
  founderLinkedinUrl = null,
}: StartupActionsProps) {
  const [pending, startTransition] = useTransition();

  if (isFounder) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {isInvestor && (
        <>
          <form
            action={() =>
              startTransition(() =>
                isInterested ? removeInterest(startupId) : expressInterest(startupId)
              )
            }
          >
            <Button type="submit" variant={isInterested ? 'secondary' : 'primary'} size="sm" disabled={pending}>
              {isInterested ? 'Remove Interest' : 'Express Interest'}
            </Button>
          </form>
          {founderLinkedinUrl ? (
            <a
              href={founderLinkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              Contact Founder (LinkedIn)
            </a>
          ) : (
            <form
              action={() =>
                startTransition(() =>
                  createContactRequest(startupId)
                )
              }
            >
              <Button type="submit" variant="secondary" size="sm" disabled={pending}>
                Contact Founder
              </Button>
            </form>
          )}
        </>
      )}
      <form
        action={() =>
          startTransition(() =>
            isBookmarked ? removeBookmark(startupId) : bookmarkStartup(startupId)
          )
        }
      >
        <Button type="submit" variant="ghost" size="sm" disabled={pending}>
          {isBookmarked ? '✓ Bookmarked' : 'Bookmark'}
        </Button>
      </form>
      <form
        action={() =>
          startTransition(() =>
            isFollowing ? unfollowStartup(startupId) : followStartup(startupId)
          )
        }
      >
        <Button type="submit" variant="ghost" size="sm" disabled={pending}>
          {isFollowing ? '✓ Following' : 'Follow'}
        </Button>
      </form>
    </div>
  );
}
