'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ExternalLink, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminFetch } from './api';

export const ADMIN_LINKS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/profile', label: 'Profile' },
  { href: '/admin/projects', label: 'Projects' },
  { href: '/admin/timeline', label: 'Career timeline' },
  { href: '/admin/focus', label: 'AI focus' },
  { href: '/admin/learnings', label: 'Certificates' },
  { href: '/admin/resume', label: 'Resume' },
];

export default function AdminNav({ siteUrl }: { siteUrl: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await adminFetch('/api/admin/logout', { method: 'POST' }).catch(() => null);
    router.replace('/admin/login');
    router.refresh();
  };

  return (
    <header className="bg-bg/90 border-border sticky top-0 z-40 -mx-4 border-b px-4 backdrop-blur sm:-mx-6 sm:px-6">
      <div className="flex h-14 items-center justify-between gap-3">
        <Link href="/admin" className="text-fg-strong font-bold tracking-tight">
          Portfolio <span className="text-accent">admin</span>
        </Link>
        <div className="flex items-center gap-1">
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-fg-strong flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm"
          >
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">View site</span>
          </a>
          <button
            type="button"
            onClick={logout}
            className="text-muted hover:text-fg-strong flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
      <nav className="-mb-px flex gap-1 overflow-x-auto pb-px">
        {ADMIN_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
              pathname === link.href
                ? 'border-accent text-fg-strong'
                : 'text-muted hover:text-fg border-transparent'
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
