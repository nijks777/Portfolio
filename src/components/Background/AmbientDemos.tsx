'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { DEMOS } from '@/components/Focus/demos';
import { cn } from '@/lib/utils';
import type { FocusKind } from '@/lib/content/types';

/**
 * The AI animations (RAG, agents, multimodal, structured output, guardrails,
 * evals) running faintly behind every page. A few fixed "slots" near the
 * edges of the screen each cycle through the topics. They sit under the
 * content, ignore the pointer and stay faint so text on top stays easy to
 * read. Which topics run comes from the "Learning" collection in the admin.
 */

type Slot = { className: string; offset: number };

const SLOTS: Slot[] = [
  // Phones and up
  { className: 'top-[14%] -right-16 sm:right-[2%]', offset: 0 },
  { className: 'bottom-[6%] -left-16 sm:left-[3%]', offset: 3 },
  // Tablets and up
  { className: 'hidden md:block top-[30%] left-[1.5%]', offset: 1 },
  { className: 'hidden md:block bottom-[18%] right-[2.5%]', offset: 4 },
  // Wide screens only
  { className: 'hidden xl:block top-[62%] left-[38%]', offset: 2 },
];

const CYCLE_MS = 9000;

export default function AmbientDemos({
  topics,
}: {
  topics: { kind: FocusKind; title: string }[];
}) {
  const reduced = useReducedMotion();
  const [cycle, setCycle] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (reduced || hidden) return;
    const id = setInterval(() => setCycle((c) => c + 1), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduced, hidden]);

  const usable = topics.filter((t) => DEMOS[t.kind]);
  if (!usable.length) return null;
  const still = Boolean(reduced) || hidden;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {SLOTS.map((slot, i) => {
        const topic = usable[(slot.offset + cycle) % usable.length];
        const Demo = DEMOS[topic.kind];
        return (
          <div
            key={i}
            className={cn(
              'absolute h-40 w-72 scale-75 opacity-[0.16] sm:scale-90 lg:scale-100 lg:opacity-[0.22]',
              slot.className
            )}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${topic.kind}-${cycle}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 1.2 }}
                className="border-border bg-surface/40 flex h-full flex-col overflow-hidden rounded-2xl border"
              >
                <span className="text-muted px-3 pt-2 font-mono text-[10px] tracking-wider uppercase">
                  {topic.title}
                </span>
                <div className="relative min-h-0 flex-1">
                  <Demo play={cycle} still={still} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
