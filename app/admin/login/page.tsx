import { redirect } from 'next/navigation';
import LoginForm from '@/components/Admin/LoginForm';
import { adminConfigured } from '@/lib/admin/auth';
import { isAdmin } from '@/lib/admin/guard';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect('/admin');
  return <LoginForm configured={adminConfigured()} />;
}
