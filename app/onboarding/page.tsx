'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { completeOnboarding } from '@/lib/auth/onboarding';
import { UserRole } from '@/lib/types/database';
import { createClient } from '@/lib/supabase/client';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'founder', label: 'Founder' },
  { value: 'investor', label: 'Investor' },
  { value: 'community', label: 'Community' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const founderProfile = selectedRoles.includes('founder');
  const investorProfile = selectedRoles.includes('investor');
  const communityProfile = selectedRoles.includes('community');

  function toggleRole(role: UserRole) {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      router.push('/login');
      return;
    }

    const formData = new FormData(form);

    const profileData = {
      founder: founderProfile
        ? {
            bio: formData.get('founderBio') as string,
            linkedin_url: formData.get('linkedin') as string,
            experience: formData.get('experience') as string,
          }
        : undefined,
      investor: investorProfile
        ? {
            preferred_industries: (formData.get('industries') as string)?.split(',').map((s) => s.trim()).filter(Boolean) ?? [],
            preferred_stages: (formData.get('stages') as string)
              ?.split(',')
              .map((s) => s.trim().replace('pre-seed', 'pre_seed'))
              .filter((s) => ['idea', 'pre_seed', 'seed', 'series_a'].includes(s)) ?? [],
            investment_min: parseFloat(formData.get('investmentMin') as string) || undefined,
            investment_max: parseFloat(formData.get('investmentMax') as string) || undefined,
          }
        : undefined,
      community: communityProfile
        ? {
            bio: formData.get('communityBio') as string,
            interests: (formData.get('interests') as string)?.split(',').map((s) => s.trim()).filter(Boolean) ?? [],
          }
        : undefined,
    };

    try {
      await completeOnboarding(user.id, selectedRoles, profileData);
      router.push('/dashboard');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Onboarding failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-startup-static">
      <div className="w-full max-w-xl scale-in rounded-2xl border border-slate-200/80 bg-white/95 shadow-xl backdrop-blur-sm p-8 space-y-6">
        <h1 className="text-2xl font-bold text-center">Complete Your Profile</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Your roles</label>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => toggleRole(r.value)}
                  className={`px-3 py-1.5 rounded-full text-sm border ${
                    selectedRoles.includes(r.value)
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'border-slate-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {founderProfile && (
            <div className="space-y-3 p-4 rounded-xl border border-slate-200/80 bg-white/50">
              <h2 className="font-medium">Founder Profile</h2>
              <input
                name="founderBio"
                placeholder="Bio"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
              <input
                name="linkedin"
                placeholder="LinkedIn URL"
                type="url"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
              <textarea
                name="experience"
                placeholder="Experience"
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
            </div>
          )}

          {investorProfile && (
            <div className="space-y-3 p-4 rounded-xl border border-slate-200/80 bg-white/50">
              <h2 className="font-medium">Investor Profile</h2>
              <input
                name="industries"
                placeholder="Preferred industries (comma-separated)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
              <input
                name="stages"
                placeholder="Preferred stages: idea, pre_seed, seed, series_a"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="investmentMin"
                  placeholder="Min investment"
                  type="number"
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
                />
                <input
                  name="investmentMax"
                  placeholder="Max investment"
                  type="number"
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
                />
              </div>
            </div>
          )}

          {communityProfile && (
            <div className="space-y-3 p-4 rounded-xl border border-slate-200/80 bg-white/50">
              <h2 className="font-medium">Community Profile</h2>
              <input
                name="communityBio"
                placeholder="Bio"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
              <input
                name="interests"
                placeholder="Interests (comma-separated)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 outline-none"
              />
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading || selectedRoles.length === 0}
            className="w-full py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Complete Setup'}
          </button>
        </form>
      </div>
    </div>
  );
}
