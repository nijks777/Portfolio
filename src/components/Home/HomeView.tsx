'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { skipImageOptimizer } from '@/lib/images';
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
  ProjectSection,
  TimelineEvent,
} from '@/lib/content/types';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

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
  featured: { section: ProjectSection | null; projects: Project[] }[];
  recent: TimelineEvent[];
  stats: { projects: number; certificates: number };
}) {
  const statItems = [
    // Short form so it fits a narrow stat column on phones: "2y 10m".
    {
      value: experience
        .replace(/ years?/, 'y')
        .replace(/ months?/, 'm'),
      label: 'experience',
    },
    { value: String(stats.projects), label: 'projects shipped' },
    { value: String(stats.certificates), label: 'certifications' },
  ].filter((s) => s.value && s.value !== '0');

  return (
    <div className="relative overflow-x-hidden">
      {/* Hero: sized to fit one screen at every width, photo included. */}
      <section className="mx-auto flex min-h-[100svh] max-w-6xl items-center px-4 pt-20 pb-8 sm:px-6 sm:pt-24 lg:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.08 }}>
            <div className="flex items-center gap-4 sm:gap-6">
              {/* Phones and tablets: the photo sits beside the name. */}
              <motion.div
                variants={fadeUp}
                className="border-accent/40 relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 sm:h-32 sm:w-32 lg:hidden"
              >
                <Image
                  src={profile.photo}
                  alt={profile.name}
                  unoptimized={skipImageOptimizer(profile.photo)}
                  fill
                  sizes="128px"
                  className="object-cover object-top"
                />
              </motion.div>
              <div className="min-w-0">
                {profile.availability.show && profile.availability.text && (
                  <motion.p
                    variants={fadeUp}
                    className="border-border bg-surface/90 text-fg mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium sm:mb-5 sm:text-sm"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="bg-ok absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping" />
                      <span className="bg-ok relative inline-flex h-2 w-2 rounded-full" />
                    </span>
                    {profile.availability.text}
                  </motion.p>
                )}
                <motion.h1
                  variants={fadeUp}
                  className="text-fg-strong text-3xl leading-[1.05] font-bold tracking-tight sm:text-5xl xl:text-6xl [@media(max-height:700px)]:xl:text-5xl"
                >
                  {profile.name}
                </motion.h1>
                <motion.p
                  variants={fadeUp}
                  className="text-accent mt-2 text-base font-semibold sm:mt-3 sm:text-xl"
                >
                  {profile.role}
                </motion.p>
              </div>
            </div>

            <motion.p
              variants={fadeUp}
              className="text-fg/85 mt-5 max-w-2xl text-[15px] leading-relaxed sm:mt-6 sm:text-base lg:text-[17px]"
            >
              <RichText text={profile.heroIntro} experience={experience} />
            </motion.p>

            <motion.div variants={fadeUp} className="mt-5 flex flex-wrap items-center gap-3 sm:mt-8">
              <Link
                href="/projects"
                className="group bg-accent text-accent-contrast hover:bg-accent-strong focus-visible:outline-accent inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-6 sm:py-3"
              >
                View my work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <button
                type="button"
                onClick={() => downloadResume().catch(() => (window.location.href = '/resume'))}
                className="border-border-strong bg-surface/90 text-fg-strong hover:border-accent hover:text-accent focus-visible:outline-accent inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-6 sm:py-3"
              >
                <Download className="h-4 w-4" />
                Resume
              </button>
              {/* Phones get these on the Contact page; hiding them keeps the
                  hero on one screen. */}
              <div className="hidden items-center gap-1 sm:flex">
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
                className="border-border mt-5 grid max-w-xl grid-cols-3 gap-4 border-t pt-3 sm:mt-8 sm:pt-6"
              >
                {statItems.map((s) => (
                  <div key={s.label} className="flex flex-col">
                    <dt className="text-muted order-2 text-xs sm:text-sm">{s.label}</dt>
                    <dd className="text-fg-strong order-1 text-lg font-semibold whitespace-nowrap sm:text-2xl">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </motion.dl>
            )}
          </motion.div>

          {/* Laptops and up: a large photo whose height follows the screen,
              so the whole picture is always visible without scrolling. */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative hidden w-full lg:block"
          >
            <div className="relative mx-auto aspect-square w-full max-w-[min(28rem,calc(100svh-12rem))] min-w-56">
            <div className="bg-accent/20 absolute -inset-8 rounded-full blur-3xl" />
            <div className="bg-signal/15 absolute -right-10 -bottom-10 h-40 w-40 rounded-full blur-3xl" />
            {/* A slowly turning ring of nodes, echoing the network behind. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              className="text-border-strong pointer-events-none absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)] motion-safe:animate-[spin_60s_linear_infinite]"
            >
              <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.25" strokeDasharray="1 2" />
              <circle cx="50" cy="1" r="1.2" className="fill-accent" />
              <circle cx="92" cy="74" r="1" className="fill-signal" />
              <circle cx="8" cy="74" r="0.9" className="fill-accent" />
            </svg>
            <div className="border-border-strong bg-surface relative aspect-square w-full overflow-hidden rounded-[2rem] border">
              <Image
                src={profile.photo}
                alt={profile.name}
                unoptimized={skipImageOptimizer(profile.photo)}
                fill
                sizes="448px"
                className="object-cover object-top"
              />
            </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 pb-20 sm:space-y-28 sm:px-6 lg:px-8">
        {/* Skills */}
        {profile.skills.length > 0 && (
          <section aria-labelledby="skills-heading">
            <h2
              id="skills-heading"
              className="text-muted mb-3 font-mono text-xs font-medium tracking-[0.18em] uppercase"
            >
              Core stack
            </h2>
            <ul className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <li
                  key={skill}
                  className="border-border bg-surface/90 text-fg rounded-full border px-3.5 py-1.5 text-sm"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Selected work: one group per featured section (production work
            first, then personal projects, as ordered in the admin). */}
        {featured.map((group, gi) => (
          <section key={group.section?.id ?? 'featured'}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                eyebrow={gi === 0 ? 'Selected work' : undefined}
                title={group.section?.name ?? 'Selected work'}
                lead={group.section?.description}
              />
              {gi === 0 && (
                <Link
                  href="/projects"
                  className="text-accent inline-flex items-center gap-1 text-sm font-semibold hover:underline"
                >
                  All projects <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {group.projects.map((project, i) => {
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
                          unoptimized={skipImageOptimizer(project.image)}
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
        ))}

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

        <FocusSection focus={focus} />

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
