'use server';

import { createClient } from '@/lib/supabase/server';
import { UserRole } from '@/lib/types/database';

export async function setUserRoles(userId: string, roles: UserRole[]) {
  const supabase = await createClient();
  const { error } = await supabase.from('user_roles').upsert(
    roles.map((role) => ({ user_id: userId, role })),
    { onConflict: 'user_id,role', ignoreDuplicates: true }
  );
  if (error) throw error;
}

export async function completeOnboarding(
  userId: string,
  roles: UserRole[],
  profileData: {
    founder?: { bio?: string; linkedin_url?: string; experience?: string };
    investor?: {
      preferred_industries?: string[];
      preferred_stages?: string[];
      investment_min?: number;
      investment_max?: number;
    };
    community?: { bio?: string; interests?: string[] };
  }
) {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (authUser) {
    await supabase.from('users').upsert(
      {
        id: authUser.id,
        email: authUser.email ?? '',
        full_name: authUser.user_metadata?.full_name ?? authUser.user_metadata?.fullName ?? null,
        avatar_url: authUser.user_metadata?.avatar_url ?? null,
      },
      { onConflict: 'id' }
    );
  }
  await setUserRoles(userId, roles);

  for (const role of roles) {
    if (role === 'founder' && profileData.founder) {
      await supabase.from('founder_profiles').upsert({
        user_id: userId,
        ...profileData.founder,
      }, { onConflict: 'user_id' });
    }
    if (role === 'investor' && profileData.investor) {
      await supabase.from('investor_profiles').upsert({
        user_id: userId,
        ...profileData.investor,
      }, { onConflict: 'user_id' });
    }
    if (role === 'community' && profileData.community) {
      await supabase.from('community_profiles').upsert({
        user_id: userId,
        ...profileData.community,
      }, { onConflict: 'user_id' });
    }
  }
}
