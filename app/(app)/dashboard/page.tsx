import { createClient } from '@/lib/supabase/server';
import { getUserRoles } from '@/lib/auth/get-user-roles';
import { getRecommendedStartups } from '@/lib/matching/recommendations';
import { FounderDashboard } from '@/components/dashboards/founder-dashboard';
import { InvestorDashboard } from '@/components/dashboards/investor-dashboard';
import { CommunityDashboard } from '@/components/dashboards/community-dashboard';
import { AdminDashboard } from '@/components/dashboards/admin-dashboard';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const roles = await getUserRoles();
  if (roles.includes('admin')) {
    return <AdminDashboard />;
  }
  if (roles.includes('founder')) {
    return <FounderDashboard userId={user.id} />;
  }
  if (roles.includes('investor')) {
    const recommended = await getRecommendedStartups(user.id);
    return <InvestorDashboard userId={user.id} recommendedStartups={recommended} />;
  }
  return <CommunityDashboard userId={user.id} />;
}
