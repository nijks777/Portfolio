'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import RichText from '@/components/RichText';
import FocusSection from '@/components/Focus/FocusSection';
import SectionHeading from '@/components/UI/SectionHeading';
import { downloadResume } from '@/lib/download-resume';
import type {
  FocusData,
  Profile,
  Project,
  TimelineEvent,
} from '@/lib/content/types';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

function isMedia(src?: string) {
  return Boolean(src?.startsWith('/api/media/'));
}

function primaryLink(p: Project) {
  return p.liveUrl ?? p.webUrl ?? p.playStoreUrl ?? p.appStoreUrl ?? p.githubUrl;
}

export default function HomeView({
  profile,
  experience,
  focus,
  featured,
  recent,
  stats,
}: {
  profile: Profile;
  experience: string;
  focus: FocusData;
  featured: Project[];
  recent: TimelineEvent[];
  stats: { projects: number; certificates: number };
}) {
  const statItems = [
    { value: experience, label: 'professional experience' },
    { value: String(stats.projects), label: 'projects shipped' },
    { value: String(stats.certificates), label: 'certifications' },
  ].filter((s) => s.value && s.value !== '0');

  return (
    <div className="relative overflow-x-hidden">
      {/* Hero */}
      <section className="mx-auto flex min-h-[100svh] max-w-6xl items-center px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
        <div className="grid w-full items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <motion.div
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.08 }}
            className="order-2 lg:order-1"
          >
            {profile.availability.show && profile.availability.text && (
              <motion.p
                variants={fadeUp}
                className="border-border bg-surface/70 text-fg mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm sm:text-sm"
              >
                <span className="relative flex h-2 w-2">
                  <span className="bg-ok absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
                  <span className="bg-ok relative inline-flex h-2 w-2 rounded-full" />
                </span>
                {profile.availability.text}
              </motion.p>
            )}

            <motion.h1
              variants={fadeUp}
              className="text-fg-strong text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl"
            >
              {profile.name}
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="text-accent mt-3 text-lg font-semibold sm:text-xl"
            >
              {profile.role}
            </motion.p>
            <motion.p
              variants={fadeUp}
              className="text-muted mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
            >
              <RichText text={profile.heroIntro} experience={experience} />
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="group bg-accent text-accent-contrast hover:bg-accent-strong inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors sm:px-6 sm:py-3"
              >
                View my work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <button
                type="button"
                onClick={() => downloadResume().catch(() => (window.location.href = '/resume'))}
                className="border-border-strong bg-surface/70 text-fg-strong hover:border-accent hover:text-accent inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold backdrop-blur-sm transition-colors sm:px-6 sm:py-3"
              >
                <Download className="h-4 w-4" />
                Resume
              </button>
              <div className="flex items-center gap-1">
                {profile.socials.github && (
                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="text-muted hover:text-fg-strong hover:bg-surface-hover rounded-full p-2.5 transition-colors"
                  >
                    <Github className="h-5 w-5" />
                  </a>
                )}
                {profile.socials.linkedin && (
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="text-muted hover:text-fg-strong hover:bg-surface-hover rounded-full p-2.5 transition-colors"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
                {profile.contact.email && (
                  <a
                    href={`mailto:${profile.contact.email}`}
                    aria-label="Email"
                    className="text-muted hover:text-fg-strong hover:bg-surface-hover rounded-full p-2.5 transition-colors"
                  >
                    <Mail className="h-5 w-5" />
                  </a>
                )}
              </div>
            </motion.div>

            {statItems.length > 0 && (
              <motion.dl
                variants={fadeUp}
                className="border-border mt-10 grid max-w-xl grid-cols-3 gap-4 border-t pt-6"
              >
                {statItems.map((s) => (
                  <div key={s.label} className="flex flex-col">
                    <dt className="text-muted order-2 text-xs sm:text-sm">{s.label}</dt>
                    <dd className="text-fg-strong order-1 text-lg font-semibold sm:text-2xl">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </motion.dl>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="order-1 mx-auto w-full max-w-[260px] sm:max-w-[320px] lg:order-2 lg:max-w-[400px]"
          >
            <div className="relative">
              <div className="bg-accent/25 absolute -inset-6 rounded-[2.5rem] blur-3xl" />
              <div className="border-border-strong bg-surface relative aspect-[4/5] overflow-hidden rounded-[2rem] border">
                <Image
                  src={profile.photo}
                  alt={profile.name}
                  unoptimized={isMedia(profile.photo)}
                  fill
                  priority
                  sizes="(max-width: 640px) 260px, (max-width: 1024px) 320px, 400px"
                  className="object-cover"
                />
              </div>
              <div className="border-border bg-surface/90 absolute -bottom-4 left-4 right-4 rounded-2xl border p-3 backdrop-blur-md sm:left-6 sm:right-auto">
                <p className="text-muted font-mono text-[10px] tracking-wider uppercase">
                  Core stack
                </p>
                <p className="text-fg-strong mt-0.5 line-clamp-1 text-sm font-medium">
                  {profile.skills.slice(0, 4).join(' · ')}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-4 pb-24 sm:space-y-32 sm:px-6 lg:px-8">
        {/* Skills */}
        {profile.skills.length > 0 && (
          <section aria-label="Skills" className="-mt-4">
            <ul className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <li
                  key={skill}
                  className="border-border bg-surface/70 text-fg rounded-full border px-3.5 py-1.5 text-sm backdrop-blur-sm"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        <FocusSection focus={focus} />

        {/* Selected work */}
        {featured.length > 0 && (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Selected work" title="Things I've built and run in production" />
              <Link
                href="/projects"
                className="text-accent inline-flex items-center gap-1 text-sm font-semibold hover:underline"
              >
                All projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {featured.map((project, i) => {
                const href = primaryLink(project);
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 0.5, delay: (i % 2) * 0.08 }}
                    className="group border-border bg-surface/80 hover:border-border-strong flex flex-col overflow-hidden rounded-2xl border backdrop-blur-sm transition-colors"
                  >
                    {project.image && (
                      <div className="bg-surface-2 relative aspect-[16/9] overflow-hidden">
                        <Image
                          src={project.image}
                          alt={project.name}
                          fill
                          unoptimized={isMedia(project.image)}
                          sizes="(max-width: 768px) 100vw, 560px"
                          className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-fg-strong text-lg font-semibold">{project.name}</h3>
                        {href && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.name}`}
                            className="text-muted hover:text-accent shrink-0 transition-colors"
                          >
                            <ArrowUpRight className="h-5 w-5" />
                          </a>
                        )}
                      </div>
                      <p className="text-muted mt-2 line-clamp-4 flex-1 text-sm leading-relaxed">
                        {project.description}
                      </p>
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 6).map((t) => (
                          <li
                            key={t}
                            className="bg-surface-2 text-fg rounded-md px-2 py-0.5 font-mono text-xs"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        )}

        {/* Experience */}
        {recent.length > 0 && (
          <section className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <SectionHeading
                eyebrow="Experience"
                title="Where I've been building"
                lead="The latest stops on the journey. The full story, from school to today, is on the about page."
              />
              <Link
                href="/about"
                className="text-accent mt-6 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
              >
                Full journey <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ol className="border-border relative space-y-8 border-l pl-6 sm:pl-8">
              {recent.map((event) => (
                <motion.li
                  key={event.id}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-10%' }}
                  transition={{ duration: 0.45 }}
                  className="relative"
                >
                  <span className="border-accent bg-bg absolute top-1.5 -left-[31px] h-3 w-3 rounded-full border-2 sm:-left-[39px]" />
                  <p className="text-accent font-mono text-xs tracking-wider uppercase">{event.year}</p>
                  <h3 className="text-fg-strong mt-1 text-lg font-semibold">{event.title}</h3>
                  <p className="text-muted mt-2 line-clamp-4 text-sm leading-relaxed">
                    {event.description}
                  </p>
                </motion.li>
              ))}
            </ol>
          </section>
        )}

        {/* Call to action */}
        <section className="border-border bg-surface/80 relative overflow-hidden rounded-3xl border px-6 py-12 text-center backdrop-blur-sm sm:px-12 sm:py-16">
          <div className="bg-accent/15 pointer-events-none absolute -top-24 left-1/2 h-48 w-2/3 -translate-x-1/2 rounded-full blur-3xl" />
          <h2 className="text-fg-strong relative text-2xl font-bold tracking-tight sm:text-3xl">
            Hiring for backend or AI engineering?
          </h2>
          <p className="text-muted relative mx-auto mt-3 max-w-xl">
            I&apos;d love to hear about the role. Reach out directly, or ask the assistant in the corner anything about my work.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="bg-accent text-accent-contrast hover:bg-accent-strong inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors"
            >
              <Mail className="h-4 w-4" />
              Get in touch
            </Link>
            <Link
              href="/resume"
              className="border-border-strong text-fg-strong hover:border-accent hover:text-accent inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-colors"
            >
              View resume
            </Link>
          </div>
        </section>
      </div>

      <footer className="border-border text-muted border-t py-8 text-center text-sm">
        &copy; {new Date().getFullYear()} {profile.name}
      </footer>
    </div>
  );
}
