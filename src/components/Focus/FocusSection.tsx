'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { FocusData } from '@/lib/content/types';
import SectionHeading from '@/components/UI/SectionHeading';

/**
 * A short, quiet list of what Jalaj is learning. The topics' animations no
 * longer live here: they run faintly behind every page (see
 * Background/AmbientDemos), so this section stays compact.
 */
export default function FocusSection({ focus }: { focus: FocusData }) {
  const topics = focus.topics.filter((t) => !t.hidden);
  if (!topics.length) return null;

  return (
    <section id="learning" aria-labelledby="learning-heading" className="scroll-mt-24">
      <SectionHeading
        id="learning-heading"
        eyebrow="Learning"
        title={focus.heading}
        lead={focus.subheading}
      />
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic, i) => (
          <motion.li
            key={topic.kind}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
            className="border-border bg-surface/70 rounded-xl border p-4 backdrop-blur-sm"
          >
            <p className="text-fg-strong flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="text-signal h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {topic.title}
            </p>
            <p className="text-muted mt-1.5 text-sm leading-relaxed">{topic.blurb}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
