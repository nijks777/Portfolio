import ProfileEditor from '@/components/Admin/ProfileEditor';
import { getProfile } from '@/lib/content/store';

export default async function AdminProfilePage() {
  return <ProfileEditor initial={await getProfile()} />;
}
