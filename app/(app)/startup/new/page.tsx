import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getUserRoles } from '@/lib/auth/get-user-roles';
import { CreateStartupForm } from '@/components/startup/create-startup-form';

export default async function NewStartupPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const roles = await getUserRoles();
  if (!roles.includes('founder')) redirect('/dashboard');

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Create Startup</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Add your startup to the ecosystem
        </p>
      </div>
      <CreateStartupForm />
    </div>
  );
}
