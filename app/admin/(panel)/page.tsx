import Link from 'next/link';
import {
  Award,
  BrainCircuit,
  FileText,
  FolderKanban,
  History,
  UserRound,
} from 'lucide-react';
import { resumeInfo } from '@/lib/content/media';
import { chatEnabled } from '@/lib/chat/enabled';
import { DATA_DIR } from '@/lib/content/paths';
import {
  getCertificates,
  getFocus,
  getProjects,
  getTimeline,
  hasLiveCopy,
} from '@/lib/content/store';

export default async function AdminHome() {
  const [projects, timeline, certs, focus, resume, edited] = await Promise.all([
    getProjects(),
    getTimeline(),
    getCertificates(),
    getFocus(),
    resumeInfo(),
    hasLiveCopy('profile'),
  ]);

  const tiles = [
    { href: '/admin/profile', icon: UserRound, title: 'Profile', text: 'Photo, intro, skills, links and contact details' },
    { href: '/admin/projects', icon: FolderKanban, title: 'Projects', text: `${projects.projects.length} projects in ${projects.sections.length} sections` },
    { href: '/admin/timeline', icon: History, title: 'Career timeline', text: `${timeline.events.length} entries on the About page` },
    { href: '/admin/focus', icon: BrainCircuit, title: 'Learning', text: `${focus.topics.filter((t) => !t.hidden).length} learning topics, animated in the background` },
    { href: '/admin/learnings', icon: Award, title: 'Certificates', text: `${certs.certificates.length} certificates` },
    {
      href: '/admin/resume',
      icon: FileText,
      title: 'Resume',
      text: resume
        ? `${resume.source === 'uploaded' ? 'Uploaded' : 'Original'} PDF, updated ${new Date(resume.updatedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`
        : 'No resume yet',
    },
  ];

  return (
    <>
      <div>
        <h1 className="text-fg-strong text-2xl font-bold">Overview</h1>
        <p className="text-muted mt-1 text-sm">
          Changes save straight to the server and show on the live site at once.
          No pull or redeploy needed.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(({ href, icon: Icon, title, text }) => (
          <Link
            key={href}
            href={href}
            className="bg-surface ring-border hover:ring-accent group rounded-2xl p-5 ring-1 transition-all"
          >
            <Icon className="text-accent h-6 w-6" />
            <h2 className="text-fg-strong mt-3 font-semibold">{title}</h2>
            <p className="text-muted mt-1 text-sm">{text}</p>
          </Link>
        ))}
      </div>
      <div className="bg-surface ring-border rounded-2xl p-5 ring-1">
        <h2 className="text-fg-strong font-semibold">AI assistant</h2>
        <p className="text-muted mt-1 text-sm">
          {chatEnabled()
            ? 'On. Visitors can type their own questions, answered from your profile, projects, timeline, certificates and resume.'
            : 'Off. Visitors only see the suggested questions. To turn it on, set ANTHROPIC_API_KEY in the server environment and restart the app.'}
        </p>
        <p className="text-muted mt-2 text-xs">
          The key lives only in the server environment, never in this portal or the content folder.
        </p>
      </div>
      <p className="text-muted text-xs">
        Content folder on this server: <code className="text-fg">{DATA_DIR}</code>
        {edited ? '' : ' (nothing saved yet, so the site shows the built-in defaults)'}
        . Back this folder up; every save also keeps older copies in its backups folder.
      </p>
    </>
  );
}
