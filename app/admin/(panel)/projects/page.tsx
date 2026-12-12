import ProjectsEditor from '@/components/Admin/ProjectsEditor';
import { getProjects } from '@/lib/content/store';

export default async function AdminProjectsPage() {
  return <ProjectsEditor initial={await getProjects()} />;
}
