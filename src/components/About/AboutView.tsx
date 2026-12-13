'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { skipImageOptimizer } from '@/lib/images';
import { cn } from '@/lib/utils';
import RichText from '@/components/RichText';
import type { TimelineEvent } from '@/lib/content/types';

type Side = 'left' | 'right';

function TimelineItem({ event, side }: { event: TimelineEvent; side: Side }) {
  const [isVisible, setIsVisible] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = itemRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={itemRef}
      className="relative mb-10 flex w-full items-center md:mb-16"
    >
      {/* Desktop Layout - Left Side Content */}
      {side === 'left' && (
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="hidden w-5/12 pr-8 text-right md:block lg:pr-12"
        >
          <div className="bg-surface/90 backdrop-blur-sm ring-border-strong inline-block rounded-2xl p-4 shadow-lg shadow-black/20 ring-1 lg:p-6">
            <h3 className="text-accent mb-2 text-xl font-bold lg:text-2xl">
              {event.year}
            </h3>
            <h4 className="text-fg-strong mb-3 text-lg font-semibold lg:text-xl">
              {event.title}
            </h4>
            <p className="text-fg/85 text-sm leading-relaxed lg:text-base">
              {event.description}
            </p>
            {event.image && (
              <div className="mt-4 overflow-hidden rounded-lg">
                <Image
                  src={event.image}
                  alt={event.title}
                  unoptimized={skipImageOptimizer(event.image)}
                  width={400}
                  height={250}
                  className={cn(
                    'h-40 w-full lg:h-48',
                    event.imageFit === 'contain'
                      ? 'bg-white object-contain p-4'
                      : 'object-cover'
                  )}
                />
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Center Timeline Dot — -translate-x-1/2 at every breakpoint so the dot
          stays centred on the vertical line (mobile: left-8, desktop: left-1/2) */}
      <div className="absolute left-8 flex -translate-x-1/2 flex-col items-center md:left-1/2">
        {/* Flickering Dot */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={
            isVisible
              ? {
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.7, 1],
                }
              : { scale: 0, opacity: 0 }
          }
          transition={{
            scale: {
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            },
            opacity: {
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
          className="relative z-10 h-5 w-5 rounded-full bg-accent shadow-lg md:h-6 md:w-6"
        >
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 rounded-full bg-accent"
          />
        </motion.div>
      </div>

      {/* Desktop Layout - Right Side Content */}
      {side === 'right' && (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="ml-auto hidden w-5/12 pl-8 text-left md:block lg:pl-12"
        >
          <div className="bg-surface/90 backdrop-blur-sm ring-border-strong inline-block rounded-2xl p-4 shadow-lg shadow-black/20 ring-1 lg:p-6">
            <h3 className="text-accent mb-2 text-xl font-bold lg:text-2xl">
              {event.year}
            </h3>
            <h4 className="text-fg-strong mb-3 text-lg font-semibold lg:text-xl">
              {event.title}
            </h4>
            <p className="text-fg/85 text-sm leading-relaxed lg:text-base">
              {event.description}
            </p>
            {event.image && (
              <div className="mt-4 overflow-hidden rounded-lg">
                <Image
                  src={event.image}
                  alt={event.title}
                  unoptimized={skipImageOptimizer(event.image)}
                  width={400}
                  height={250}
                  className={cn(
                    'h-40 w-full lg:h-48',
                    event.imageFit === 'contain'
                      ? 'bg-white object-contain p-4'
                      : 'object-cover'
                  )}
                />
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Mobile Layout - All Items on Right */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="ml-auto w-[calc(100%-3.5rem)] text-left md:hidden"
      >
        <div className="bg-surface/90 backdrop-blur-sm ring-border-strong rounded-2xl p-4 shadow-lg shadow-black/20 ring-1">
          <h3 className="text-accent mb-2 text-lg font-bold">{event.year}</h3>
          <h4 className="text-fg-strong mb-2 text-base font-semibold">
            {event.title}
          </h4>
          <p className="text-fg/85 text-sm leading-relaxed">
            {event.description}
          </p>
          {event.image && (
            <div className="mt-3 overflow-hidden rounded-lg">
              <Image
                src={event.image}
                alt={event.title}
                unoptimized={skipImageOptimizer(event.image)}
                width={400}
                height={250}
                className={cn(
                  'h-36 w-full',
                  event.imageFit === 'contain'
                    ? 'bg-white object-contain p-3'
                    : 'object-cover'
                )}
              />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function AboutView({
  intro,
  experience,
  highlights,
  events,
}: {
  intro: string;
  experience: string;
  highlights: { label: string; value: string }[];
  events: TimelineEvent[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <div className="relative min-h-screen pt-20 pb-20 sm:pt-24 lg:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header: intro and quick facts, all visible on first load. */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-14 grid gap-6 sm:mb-20 lg:grid-cols-[1.4fr_1fr] lg:items-start lg:gap-10"
        >
          <div>
            <p className="text-accent mb-3 flex items-center gap-2 font-mono text-xs font-medium tracking-[0.18em] uppercase">
              <span className="bg-accent inline-block h-px w-6" />
              My journey
            </p>
            <h1 className="text-fg-strong text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              About <span className="text-accent">Me</span>
            </h1>
            <p className="text-fg/90 mt-5 text-base leading-relaxed sm:text-lg">
              <RichText text={intro} experience={experience} />
            </p>
          </div>
          {highlights.length > 0 && (
            <dl className="border-border-strong bg-surface/90 divide-border divide-y rounded-2xl border px-5 py-2 shadow-lg shadow-black/20 backdrop-blur-sm">
              {highlights.map((h) => (
                <div
                  key={`${h.label}-${h.value}`}
                  className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5"
                >
                  <dt className="text-accent font-mono text-xs leading-5 tracking-wider uppercase">
                    {h.label}
                  </dt>
                  <dd className="text-fg-strong text-sm leading-5">{h.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </motion.div>

        <h2 className="text-fg-strong mb-10 text-center text-2xl font-bold tracking-tight sm:text-3xl">
          From Kanpur to <span className="text-accent">production</span>
        </h2>

        {/* Timeline Container */}
        <div ref={containerRef} className="relative">
          {/* Vertical Line - Background (Mobile: left side, Desktop: center) */}
          <div className="bg-muted/50 absolute top-0 left-8 h-full w-0.5 -translate-x-1/2 rounded-full md:left-1/2 md:w-1" />

          {/* Vertical Line - Animated Progress */}
          <motion.div
            style={{ height: lineHeight }}
            className="from-accent to-signal absolute top-0 left-8 w-0.5 -translate-x-1/2 rounded-full bg-gradient-to-b shadow-[0_0_12px_var(--accent)] md:left-1/2 md:w-1"
          />

          {/* Timeline Events */}
          <div className="relative">
            {/* Entries alternate sides automatically, starting on the left. */}
            {events.map((event, index) => (
              <TimelineItem
                key={event.id}
                event={event}
                side={index % 2 === 0 ? 'left' : 'right'}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
