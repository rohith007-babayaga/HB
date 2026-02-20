import Link from 'next/link';
import { signOut } from '@/lib/auth/actions';
import { UserRole } from '@/lib/types/database';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface DashboardNavProps {
  roles: UserRole[];
}

const LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/explore', label: 'Explore' },
] as const;

export function DashboardNav({ roles }: DashboardNavProps) {
  const isAdmin = roles.includes('admin');

  return (
    <nav className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          <div className="flex items-center gap-6">
            <Link href="/" className="font-bold text-primary-600 hover:text-primary-700 transition-colors">
              HB Ecosystem
            </Link>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                {l.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="text-sm text-amber-600 hover:text-amber-500 transition-colors"
              >
                Admin
              </Link>
            )}
          </div>
          <form action={signOut} className="flex items-center">
            <Button type="submit" variant="ghost" size="sm">
              Sign Out
            </Button>
          </form>
        </div>
      </div>
    </nav>
  );
}
