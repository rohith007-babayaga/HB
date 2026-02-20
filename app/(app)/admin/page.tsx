import { redirect } from 'next/navigation';
import { getUserRoles } from '@/lib/auth/get-user-roles';
import { AdminDashboard } from '@/components/dashboards/admin-dashboard';

export default async function AdminPage() {
  const roles = await getUserRoles();
  if (!roles.includes('admin')) redirect('/dashboard');

  return <AdminDashboard />;
}
