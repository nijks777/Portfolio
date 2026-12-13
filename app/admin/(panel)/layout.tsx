import AdminNav from '@/components/Admin/AdminNav';
import { requireAdminPage } from '@/lib/admin/guard';

export const dynamic = 'force-dynamic';

export default async function AdminPanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireAdminPage();
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
      <AdminNav siteUrl={process.env.PUBLIC_SITE_URL || '/'} />
      <div className="mt-6 space-y-6">{children}</div>
    </div>
  );
}
