import HomeView from '@/components/Home/HomeView';
import { getProfile } from '@/lib/content/store';
import { getExperienceDuration } from '@/lib/experience';

// Read content on every request so admin edits show without a redeploy.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const profile = await getProfile();
  return (
    <HomeView
      profile={profile}
      experience={getExperienceDuration(profile.careerStartDate)}
    />
  );
}
