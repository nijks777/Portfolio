import type { Metadata } from 'next';
import { assertAdminHost } from '@/lib/admin/guard';

export const metadata: Metadata = {
  title: 'Portfolio admin',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await assertAdminHost();
  return <div className="bg-bg min-h-dvh">{children}</div>;
}
