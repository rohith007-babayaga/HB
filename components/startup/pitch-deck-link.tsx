import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { getPitchDeckSignedUrl } from '@/lib/storage/pitch-deck';

interface PitchDeckLinkProps {
  path: string;
}

export async function PitchDeckLink({ path }: PitchDeckLinkProps) {
  try {
    const signedUrl = await getPitchDeckSignedUrl(path);
    return (
      <Card>
        <CardHeader className="font-semibold">Pitch Deck</CardHeader>
        <CardContent>
          <a
            href={signedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:underline"
          >
            View Pitch Deck →
          </a>
        </CardContent>
      </Card>
    );
  } catch {
    return (
      <Card>
        <CardHeader className="font-semibold">Pitch Deck</CardHeader>
        <CardContent>
          <p className="text-slate-500">Pitch deck unavailable</p>
        </CardContent>
      </Card>
    );
  }
}
