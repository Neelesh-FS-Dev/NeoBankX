'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  FileCheck,
  LifeBuoy,
  Receipt,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/lib/store';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/fraud', label: 'Fraud', icon: ShieldAlert },
  { href: '/kyc', label: 'KYC', icon: FileCheck },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/support', label: 'Support', icon: LifeBuoy },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-slate-200 bg-white">
      <div className="px-5 py-6">
        <span className="text-lg font-extrabold tracking-tight">
          NeoBank<span className="text-brand"> X</span>
        </span>
        <p className="text-xs text-slate-400">Admin Console</p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
                active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50',
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="mb-2 px-2 text-xs text-slate-500">
          {user ? `${user.firstName} · ${user.role}` : 'Not signed in'}
        </div>
        <button
          onClick={() => {
            logout();
            router.replace('/login');
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </aside>
  );
}
