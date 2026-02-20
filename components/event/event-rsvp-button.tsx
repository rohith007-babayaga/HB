'use client';

import { useTransition } from 'react';
import { rsvpEvent, cancelRsvp } from '@/lib/actions/event';
import { Button } from '@/components/ui/button';

interface EventRSVPButtonProps {
  eventId: string;
  hasRsvped: boolean;
}

export function EventRSVPButton({ eventId, hasRsvped }: EventRSVPButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={() =>
        startTransition(() => (hasRsvped ? cancelRsvp(eventId) : rsvpEvent(eventId)))
      }
    >
      <Button type="submit" variant="secondary" size="sm" disabled={pending}>
        {hasRsvped ? 'Cancel RSVP' : 'RSVP'}
      </Button>
    </form>
  );
}
