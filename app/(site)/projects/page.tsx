import ProjectsView from '@/components/Projects/ProjectsView';
import { getProjects } from '@/lib/content/store';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const { sections, projects } = await getProjects();
  return <ProjectsView sections={sections} projects={projects} />;
}
