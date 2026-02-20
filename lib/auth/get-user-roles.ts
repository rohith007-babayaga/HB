import { createClient } from '@/lib/supabase/server';
import { UserRole } from '@/lib/types/database';

export async function getUserRoles(): Promise<UserRole[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  return (data ?? []).map((r) => r.role as UserRole);
}
