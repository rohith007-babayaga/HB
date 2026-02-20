import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Startup } from '@/lib/types/database';
import { getPitchDeckSignedUrl } from '@/lib/storage/pitch-deck';

interface StartupCardProps {
  startup: Startup;
}

export async function StartupCard({ startup }: StartupCardProps) {
  let imageUrl: string | null = null;
  if (startup.images?.length) {
    try {
      imageUrl = await getPitchDeckSignedUrl(startup.images[0], 3600);
    } catch {
      // Ignore - show card without image
    }
  }

  return (
    <Card className="hover:shadow-lg transition-shadow overflow-hidden">
      {imageUrl && (
        <Link href={`/startup/${startup.id}`} className="block aspect-video relative bg-slate-100">
          <Image
            src={imageUrl}
            alt={startup.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
            unoptimized
          />
        </Link>
      )}
      <CardContent className="pt-4">
        <Link
          href={`/startup/${startup.id}`}
          className="font-semibold text-primary-600 hover:underline"
        >
          {startup.name}
        </Link>
        <p className="text-sm text-slate-600 mt-1">
          {startup.industry} • {startup.stage}
        </p>
        <p className="text-sm mt-2 line-clamp-2">{startup.description}</p>
        {startup.location && (
          <p className="text-xs text-slate-500 mt-2">📍 {startup.location}</p>
        )}
        {startup.funding_ask && (
          <p className="text-xs text-slate-500 mt-1">
            Funding ask: ${(startup.funding_ask / 1000).toFixed(0)}k
          </p>
        )}
      </CardContent>
    </Card>
  );
}
