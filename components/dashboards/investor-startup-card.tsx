import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Startup } from '@/lib/types/database';
import { getPitchDeckSignedUrl } from '@/lib/storage/pitch-deck';
import { InvestorQuickActions } from './investor-quick-actions';

interface InvestorStartupCardProps {
  startup: Startup;
  isInterested: boolean;
  isBookmarked: boolean;
}

export async function InvestorStartupCard({
  startup,
  isInterested,
  isBookmarked,
}: InvestorStartupCardProps) {
  let imageUrl: string | null = null;
  if (startup.images?.length) {
    try {
      imageUrl = await getPitchDeckSignedUrl(startup.images[0], 3600);
    } catch {
      // Ignore
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-slate-200/80 group">
      <Link href={`/startup/${startup.id}`} className="block">
        <div className="aspect-video relative bg-gradient-to-br from-slate-100 to-slate-200">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={startup.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-bold text-slate-300">
                {startup.name.charAt(0)}
              </span>
            </div>
          )}
          <div className="absolute top-2 left-2 flex gap-2">
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-white/90 text-slate-700 shadow-sm">
              {startup.industry}
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary-500/90 text-white shadow-sm">
              {startup.stage}
            </span>
          </div>
        </div>
      </Link>
      <CardContent className="pt-4">
        <Link
          href={`/startup/${startup.id}`}
          className="font-semibold text-lg text-slate-900 hover:text-primary-600 transition-colors"
        >
          {startup.name}
        </Link>
        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
          {startup.description ?? 'No description'}
        </p>
        <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-500">
          {startup.location && <span>📍 {startup.location}</span>}
          {startup.funding_ask != null && (
            <span className="font-medium text-primary-600">
              ${(Number(startup.funding_ask) / 1000).toFixed(0)}k ask
            </span>
          )}
        </div>
        <InvestorQuickActions
          startupId={startup.id}
          isInterested={isInterested}
          isBookmarked={isBookmarked}
        />
      </CardContent>
    </Card>
  );
}
