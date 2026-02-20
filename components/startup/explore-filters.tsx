'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const INDUSTRIES = ['Fintech', 'Health', 'SaaS', 'AI/ML', 'E-commerce', 'EdTech', 'Climate', 'Other'];
const STAGES = ['idea', 'pre_seed', 'seed', 'series_a'];

function ExploreFiltersInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    router.push(`/explore?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-4 p-4 rounded-lg border border-slate-200/80 bg-white/95 shadow-sm">
      <div>
        <label className="text-xs text-slate-600 block mb-1">Industry</label>
        <select
          value={searchParams.get('industry') ?? ''}
          onChange={(e) => updateFilter('industry', e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
        >
          <option value="">All</option>
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs text-slate-600 block mb-1">Stage</label>
        <select
          value={searchParams.get('stage') ?? ''}
          onChange={(e) => updateFilter('stage', e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
        >
          <option value="">All</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs text-slate-600 block mb-1">Location</label>
        <input
          type="text"
          placeholder="Search location"
          defaultValue={searchParams.get('location') ?? ''}
          onBlur={(e) => updateFilter('location', e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && updateFilter('location', (e.target as HTMLInputElement).value)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 placeholder:text-slate-500"
        />
      </div>
    </div>
  );
}

export function ExploreFilters() {
  return (
    <Suspense fallback={<div className="h-20" />}>
      <ExploreFiltersInner />
    </Suspense>
  );
}
