import HomeView from '@/components/Home/HomeView';
import {
  getCertificates,
  getFocus,
  getProfile,
  getProjects,
  getTimeline,
} from '@/lib/content/store';
import { getExperienceDuration } from '@/lib/experience';
import type { Project, ProjectSection } from '@/lib/content/types';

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

  // Each "featured" (wide) section gets its own group on the home page, in
  // section order and under the section's own name, so production work and
  // personal projects stay clearly apart. With none marked, the first few
  // projects show as one untitled group.
  let featured: { section: ProjectSection | null; projects: Project[] }[] =
    projects.sections
    .filter((s) => s.wide)
    .map((section) => ({
      section,
      projects: projects.projects
        .filter((p) => p.sectionId === section.id)
        .slice(0, 4),
    }))
    .filter((g) => g.projects.length > 0);
  if (!featured.length) {
    featured = [{ section: null, projects: projects.projects.slice(0, 4) }];
  }

  return (
    <HomeView
      profile={profile}
      experience={getExperienceDuration(profile.careerStartDate)}
      focus={focus}
      featured={featured}
      recent={timeline.events.slice(-3).reverse()}
      stats={{
        projects: projects.projects.length,
        certificates: certificates.certificates.length,
      }}
    />
  );
}
