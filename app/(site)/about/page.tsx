import AboutView from '@/components/About/AboutView';
import { getProfile, getTimeline } from '@/lib/content/store';
import { getExperienceDuration } from '@/lib/experience';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [profile, timeline] = await Promise.all([getProfile(), getTimeline()]);
  return (
    <AboutView
      intro={profile.aboutIntro}
      experience={getExperienceDuration(profile.careerStartDate)}
      highlights={profile.aboutHighlights ?? []}
      events={timeline.events}
    />
  );
}
