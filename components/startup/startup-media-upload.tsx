'use client';

import { useTransition, useState } from 'react';
import { uploadPitchDeck, uploadStartupImages, removeStartupImage } from '@/lib/actions/pitch-deck';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

interface StartupMediaUploadProps {
  startupId: string;
  pitchDeckUrl: string | null;
  images?: string[];
}

export function StartupMediaUpload({ startupId, pitchDeckUrl }: StartupMediaUploadProps) {
  const [pending, startTransition] = useTransition();
  const [deckError, setDeckError] = useState<string | null>(null);
  const [imagesError, setImagesError] = useState<string | null>(null);

  function handlePitchDeckSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setDeckError(null);
    startTransition(async () => {
      try {
        await uploadPitchDeck(startupId, formData);
      } catch (err) {
        setDeckError(err instanceof Error ? err.message : 'Upload failed');
      }
    });
  }

  function handleImagesSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const files = formData.getAll('files') as File[];
    if (!files.length || !files[0]?.size) {
      setImagesError('Select at least one image');
      return;
    }
    setImagesError(null);
    startTransition(async () => {
      try {
        await uploadStartupImages(startupId, formData);
      } catch (err) {
        setImagesError(err instanceof Error ? err.message : 'Upload failed');
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="font-semibold">Pitch Deck / Presentation</CardHeader>
        <CardContent className="space-y-4">
          {pitchDeckUrl && (
            <p className="text-sm text-slate-600">Current: {pitchDeckUrl.split('/').pop()}</p>
          )}
          <form onSubmit={handlePitchDeckSubmit} className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">
                Upload PDF or PowerPoint
              </label>
              <input
                name="file"
                type="file"
                accept=".pdf,.ppt,.pptx"
                required
                className="block text-sm"
              />
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? 'Uploading...' : 'Upload'}
            </Button>
          </form>
          {deckError && <p className="text-sm text-red-500">{deckError}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="font-semibold">Images</CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleImagesSubmit} className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">
                Upload images (PNG, JPEG)
              </label>
              <input
                name="files"
                type="file"
                accept=".png,.jpg,.jpeg"
                multiple
                className="block text-sm"
              />
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? 'Uploading...' : 'Upload'}
            </Button>
          </form>
          {imagesError && <p className="text-sm text-red-500">{imagesError}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
