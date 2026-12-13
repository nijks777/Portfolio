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

type Slot = { className: string; offset: number; minWidth: number };

/**
 * Tiles sit near the screen edges. Only those whose minimum width fits are
 * mounted, so hidden tiles cost no timers. The container below also fades
 * out the middle of the screen, where the text is.
 */
const SLOTS: Slot[] = [
  { className: 'top-[14%] -right-16 sm:right-[2%]', offset: 0, minWidth: 0 },
  { className: 'bottom-[6%] -left-16 sm:left-[3%]', offset: 3, minWidth: 0 },
  // Only where the side gutters are wide enough to hold a tile.
  { className: 'top-[30%] left-[1.5%]', offset: 1, minWidth: 1536 },
  { className: 'bottom-[18%] right-[2.5%]', offset: 4, minWidth: 1536 },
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
  // Null until mounted: the server can't know the screen width or the
  // reduced-motion setting, so rendering nothing there avoids a mismatch.
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (reduced || hidden) return;
    const id = setInterval(() => setCycle((c) => c + 1), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduced, hidden]);

  const usable = topics.filter((t) => DEMOS[t.kind]);
  if (!usable.length || width === null) return null;
  const slots = SLOTS.filter((slot) => width >= slot.minWidth);
  const still = Boolean(reduced) || hidden;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [mask-image:radial-gradient(ellipse_65%_60%_at_50%_45%,transparent_55%,black_90%)]"
    >
      {slots.map((slot, i) => {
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
