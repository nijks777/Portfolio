'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FocusData, FocusTopic } from '@/lib/content/types';
import { DEMOS } from './demos';
import SectionHeading from '@/components/UI/SectionHeading';

function FocusCard({ topic, index }: { topic: FocusTopic; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-15% 0px -15% 0px' });
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(0);
  const Demo = DEMOS[topic.kind];

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
      className="group border-border bg-surface/80 hover:border-border-strong flex flex-col overflow-hidden rounded-2xl border backdrop-blur-sm transition-colors"
    >
      <button
        type="button"
        onClick={() => setPlay((p) => p + 1)}
        className="border-border bg-bg/40 relative h-40 w-full cursor-pointer border-b text-left"
        aria-label={`Replay the ${topic.title} animation`}
      >
        {Demo && <Demo key={play} play={play} still={Boolean(reduced) || !inView} />}
        <span className="text-muted absolute right-2 bottom-2 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-60">
          <RotateCcw className="h-3.5 w-3.5" />
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-fg-strong text-base font-semibold">{topic.title}</h3>
        <p className="text-muted mt-2 flex-1 text-sm leading-relaxed">{topic.blurb}</p>
        {topic.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {topic.tags.map((tag) => (
              <li
                key={tag}
                className="border-border text-fg rounded-full border px-2.5 py-0.5 text-xs"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.article>
  );
}

export default function FocusSection({ focus }: { focus: FocusData }) {
  const topics = focus.topics.filter((t) => !t.hidden && DEMOS[t.kind]);
  if (!topics.length) return null;

  return (
    <section id="ai-focus" className="scroll-mt-24">
      <SectionHeading eyebrow="AI engineering" title={focus.heading} lead={focus.subheading} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {topics.map((topic, i) => (
          <FocusCard key={topic.kind} topic={topic} index={i} />
        ))}
      </div>
    </section>
  );
}
