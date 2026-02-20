import { getPitchDeckSignedUrl } from '@/lib/storage/pitch-deck';

interface StartupImagesGalleryProps {
  images: string[];
}

export async function StartupImagesGallery({ images }: StartupImagesGalleryProps) {
  if (!images?.length) return null;

  const urls = await Promise.allSettled(
    images.map((path) => getPitchDeckSignedUrl(path))
  );

  const validUrls = urls
    .filter((r) => r.status === 'fulfilled')
    .map((r) => (r as PromiseFulfilledResult<string>).value);

  if (!validUrls.length) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {validUrls.map((url, i) => (
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:opacity-90"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={`Startup image ${i + 1}`}
            className="w-full aspect-video object-cover"
          />
        </a>
      ))}
    </div>
  );
}
