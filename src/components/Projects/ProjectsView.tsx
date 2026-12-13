'use client';

import { motion, type Variants } from 'framer-motion';
import {
  Search,
  Github,
  ExternalLink,
  Code2,
  Globe,
  Play,
  Apple,
} from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';
import { skipImageOptimizer } from '@/lib/images';
import { cn } from '@/lib/utils';
import type { Project, ProjectSection } from '@/lib/content/types';

/** Cover palette. Written as full class strings so Tailwind can see them. */
const COVER_GRADIENTS = [
  'from-orange-500 to-amber-600',
  'from-rose-500 to-orange-600',
  'from-violet-500 to-indigo-600',
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-fuchsia-500 to-purple-600',
];

/** Deterministic cover art, so a project keeps the same colour across renders. */
function projectCover(project: Project) {
  const hash = [...project.id].reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0
  );

  const words = project.name
    // Split camelCase too, so "TinyLink" reads as TL rather than T.
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(' ')
    .filter(Boolean);

  // Single-word names would only yield one letter, so take two characters.
  const initials =
    words.length > 1
      ? words
          .slice(0, 2)
          .map((word) => word[0])
          .join('')
          .toUpperCase()
      : (words[0] ?? project.id).slice(0, 2).toUpperCase();

  return {
    gradient: COVER_GRADIENTS[hash % COVER_GRADIENTS.length],
    initials,
  };
}

export default function ProjectsView({
  sections,
  projects,
}: {
  sections: ProjectSection[];
  projects: Project[];
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const sectionNames = new Map(sections.map((s) => [s.id, s.name]));

  const filteredProjects = projects.filter((project) => {
    const query = searchQuery.toLowerCase();
    return (
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      (sectionNames.get(project.sectionId) ?? '')
        .toLowerCase()
        .includes(query) ||
      project.techStack.some((tech) => tech.toLowerCase().includes(query))
    );
  });

  // Sections render in the order set in the admin portal.
  const groupedProjects = sections.map((section) => ({
    section,
    items: filteredProjects.filter((p) => p.sectionId === section.id),
  }));

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <div className="relative min-h-screen pt-20 pb-16 sm:pt-24 lg:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 text-center sm:mb-8"
        >
          <p className="text-accent mb-2 font-mono text-xs font-medium tracking-[0.18em] uppercase">
            Work
          </p>
          <h1 className="text-fg-strong mb-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            My Projects
          </h1>
          <p className="text-muted mx-auto max-w-2xl text-sm sm:text-base">
            Explore my portfolio of web applications, AI projects, games, and
            more
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mb-8 max-w-2xl sm:mb-10"
        >
          <div className="relative">
            <Search className="text-muted absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by project name, tech stack, or section..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-surface text-fg-strong w-full rounded-full border-2 py-3 pr-6 pl-12 shadow-lg transition-all focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
            />
          </div>
        </motion.div>

        {/* Projects by Section */}
        <div className="space-y-12 sm:space-y-16">
          {groupedProjects.map(({ section, items }) => {
            if (items.length === 0) return null;

            // "Wide" sections (featured work) use a two-column grid.
            const isWide = Boolean(section.wide);

            return (
              <motion.div
                key={section.id}
                initial="hidden"
                animate="visible"
                variants={containerVariants}
              >
                <div className="mb-4 sm:mb-6">
                  <h2 className="text-fg-strong text-xl font-bold sm:text-2xl">
                    {section.name}
                  </h2>
                  {section.description && (
                    <p className="text-muted mt-2 text-sm sm:text-base">
                      {section.description}
                    </p>
                  )}
                </div>
                <div
                  className={cn(
                    'grid gap-6 sm:grid-cols-2 sm:gap-8',
                    !isWide && 'lg:grid-cols-3'
                  )}
                >
                  {items.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      variants={itemVariants}
                    />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* No Results */}
        {filteredProjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center"
          >
            <p className="text-muted text-xl">
              No projects found matching your search.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  variants,
}: {
  project: Project;
  variants: Variants;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const cover = projectCover(project);

  // Only render tiles for platforms that actually have a link.
  const storeLinks = [
    { label: 'Web', href: project.webUrl, icon: Globe },
    { label: 'Play Store', href: project.playStoreUrl, icon: Play },
    { label: 'App Store', href: project.appStoreUrl, icon: Apple },
  ].filter(
    (link): link is { label: string; href: string; icon: typeof Globe } =>
      Boolean(link.href)
  );

  return (
    <motion.div
      variants={variants}
      whileHover={{ y: -8 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group bg-surface/80 backdrop-blur-sm ring-border relative overflow-hidden rounded-2xl ring-1 transition-all hover:ring-border-strong"
    >
      {/* Tech Stack Badge */}
      <div className="absolute top-4 right-4 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
          transition={{ duration: 0.2 }}
          className="bg-surface ring-border rounded-full px-3 py-1.5 shadow-lg ring-1"
        >
          <div className="flex items-center gap-1">
            <Code2 className="text-accent h-3 w-3" />
            <span className="text-fg text-xs font-medium">Tech Stack</span>
          </div>
        </motion.div>
      </div>

      {/* Project cover: real screenshot when one exists, generated art otherwise */}
      <div
        className={cn(
          'relative h-36 w-full overflow-hidden sm:h-40',
          !project.image && `bg-gradient-to-br ${cover.gradient}`
        )}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} screenshot`}
            unoptimized={skipImageOptimizer(project.image)}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <>
            {/* Soft light wash so the flat gradient reads as artwork */}
            <div className="absolute -top-12 -right-10 h-36 w-36 rounded-full bg-white/20 blur-2xl" />
            <div className="absolute -bottom-14 -left-8 h-40 w-40 rounded-full bg-black/10 blur-2xl" />

            <div className="relative flex h-full flex-col items-center justify-center px-4 text-center">
              <span className="text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl">
                {cover.initials}
              </span>
              <p className="mt-2 text-sm font-medium text-white/90">
                {project.name}
              </p>
            </div>
          </>
        )}

        {/* Tech Stack Overlay on Hover — pointer devices only. Touch devices
            never fire hover, so the stack is listed inline below instead. */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/80 p-4 [@media(hover:hover)]:flex"
        >
          <div className="flex flex-wrap justify-center gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-contrast"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Project Info */}
      <div className="p-5 sm:p-6">
        <h3 className="text-fg-strong mb-2 text-lg font-bold sm:text-xl">
          {project.name}
        </h3>
        <p className="text-muted mb-4 line-clamp-2 text-sm">
          {project.description}
        </p>

        {/* Tech Stack — always visible where hover is unavailable */}
        <div className="mb-4 flex flex-wrap gap-1.5 [@media(hover:hover)]:hidden">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="bg-accent-soft text-accent ring-border rounded-full px-2.5 py-1 text-xs font-medium ring-1"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Product links (Web / Play Store / App Store) — one tile per platform */}
        {storeLinks.length > 0 && (
          <div
            className={cn(
              'mb-3 grid gap-2',
              // Static class strings so Tailwind can see them.
              storeLinks.length === 1 && 'grid-cols-1',
              storeLinks.length === 2 && 'grid-cols-2',
              storeLinks.length >= 3 && 'grid-cols-3'
            )}
          >
            {storeLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn border-border bg-accent-soft hover:border-accent hover:bg-accent-soft flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 px-2 py-3 text-center transition-all"
              >
                <Icon className="text-accent h-5 w-5 transition-transform group-hover/btn:scale-110" />
                <span className="text-accent text-[11px] leading-tight font-semibold">
                  {label}
                </span>
              </a>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        {(project.liveUrl || project.githubUrl) && (
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn flex min-w-[7.5rem] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-medium text-accent-contrast shadow-md transition-all hover:scale-105 hover:shadow-lg"
              >
                <ExternalLink className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                Live Link
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'group/btn border-border-strong bg-surface text-fg hover:border-border-strong hover:bg-surface-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-all hover:scale-105',
                  project.liveUrl ? 'min-w-[7.5rem] flex-1' : 'w-full'
                )}
              >
                <Github className="h-4 w-4 transition-transform group-hover/btn:rotate-12" />
                Github Link
              </a>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
