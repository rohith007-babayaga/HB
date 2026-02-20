'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createStartup } from '@/lib/actions/startup';
import { uploadPitchDeck, uploadStartupImages } from '@/lib/actions/pitch-deck';
import { Button } from '@/components/ui/button';
import { StartupStage, StartupVisibility } from '@/lib/types/database';

const STAGES: { value: StartupStage; label: string }[] = [
  { value: 'idea', label: 'Idea' },
  { value: 'pre_seed', label: 'Pre-seed' },
  { value: 'seed', label: 'Seed' },
  { value: 'series_a', label: 'Series A' },
];

export function CreateStartupForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const pitchDeckFile = formData.get('pitchDeck') as File | null;
    const imageFiles = formData.getAll('images') as File[];

    startTransition(async () => {
      try {
        const data = await createStartup({
          name: formData.get('name') as string,
          industry: formData.get('industry') as string,
          stage: formData.get('stage') as StartupStage,
          description: formData.get('description') as string || undefined,
          funding_ask: parseFloat(formData.get('funding_ask') as string) || undefined,
          location: formData.get('location') as string || undefined,
          website: formData.get('website') as string || undefined,
          visibility: (formData.get('visibility') as StartupVisibility) || 'public',
        });

        if (pitchDeckFile?.size) {
          const deckFormData = new FormData();
          deckFormData.append('file', pitchDeckFile);
          await uploadPitchDeck(data.id, deckFormData);
        }

        if (imageFiles.length && imageFiles.some((f) => f.size)) {
          const imagesFormData = new FormData();
          imageFiles.filter((f) => f.size).forEach((f) => imagesFormData.append('files', f));
          await uploadStartupImages(data.id, imagesFormData);
        }

        router.push(`/startup/${data.id}`);
        router.refresh();
      } catch (err) {
        console.error(err);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1 text-slate-700">
          Startup Name *
        </label>
        <input
          id="name"
          name="name"
          required
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
        />
      </div>
      <div>
        <label htmlFor="industry" className="block text-sm font-medium mb-1 text-slate-700">
          Industry *
        </label>
        <input
          id="industry"
          name="industry"
          required
          placeholder="e.g. Fintech, Health, SaaS"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
        />
      </div>
      <div>
        <label htmlFor="stage" className="block text-sm font-medium mb-1 text-slate-700">
          Stage *
        </label>
        <select
          id="stage"
          name="stage"
          required
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
        >
          {STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1 text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="funding_ask" className="block text-sm font-medium mb-1 text-slate-700">
            Funding Ask ($)
          </label>
          <input
            id="funding_ask"
            name="funding_ask"
            type="number"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
          />
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium mb-1 text-slate-700">
            Location
          </label>
          <input
            id="location"
            name="location"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
          />
        </div>
      </div>
      <div>
        <label htmlFor="website" className="block text-sm font-medium mb-1">
          Website
        </label>
        <input
          id="website"
          name="website"
          type="url"
          placeholder="https://"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
        />
      </div>
      <div>
        <label htmlFor="visibility" className="block text-sm font-medium mb-1 text-slate-700">
          Visibility
        </label>
        <select
          id="visibility"
          name="visibility"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </div>
      <div className="rounded-xl border border-slate-200/80 bg-white/50 p-4 space-y-4">
        <h3 className="font-medium">Media (optional)</h3>
        <div>
          <label htmlFor="pitchDeck" className="block text-sm font-medium mb-1">
            Pitch Deck / Presentation (PDF, PowerPoint)
          </label>
          <input
            id="pitchDeck"
            name="pitchDeck"
            type="file"
            accept=".pdf,.ppt,.pptx"
            className="block text-sm"
          />
        </div>
        <div>
          <label htmlFor="images" className="block text-sm font-medium mb-1">
            Images (PNG, JPEG)
          </label>
          <input
            id="images"
            name="images"
            type="file"
            accept=".png,.jpg,.jpeg"
            multiple
            className="block text-sm"
          />
        </div>
      </div>
      <div className="flex gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? 'Creating...' : 'Create Startup'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
