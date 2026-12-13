import HomeView from '@/components/Home/HomeView';
import {
  getCertificates,
  getFocus,
  getProfile,
  getProjects,
  getTimeline,
} from '@/lib/content/store';
import { getExperienceDuration } from '@/lib/experience';

// Read content on every request so admin edits show without a redeploy.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const [profile, projects, timeline, certificates, focus] = await Promise.all([
    getProfile(),
    getProjects(),
    getTimeline(),
    getCertificates(),
    getFocus(),
  ]);

  // Projects in "featured" (wide) sections lead the home page; if none are
  // marked, the first few projects are used instead.
  const featuredSections = new Set(
    projects.sections.filter((s) => s.wide).map((s) => s.id)
  );
  let featured = projects.projects.filter((p) => featuredSections.has(p.sectionId));
  if (!featured.length) featured = projects.projects;

  return (
    <HomeView
      profile={profile}
      experience={getExperienceDuration(profile.careerStartDate)}
      focus={focus}
      featured={featured.slice(0, 4)}
      recent={timeline.events.slice(-3).reverse()}
      stats={{
        projects: projects.projects.length,
        certificates: certificates.certificates.length,
      }}
    />
  );
}
