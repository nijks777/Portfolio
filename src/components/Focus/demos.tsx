'use client';

/**
 * Small looping demos, one per AI engineering topic. Each is plain SVG/HTML
 * animated with Framer Motion, sized to sit in a card. `play` restarts the
 * loop (the card bumps it on click), and `still` shows a calm final frame for
 * visitors who prefer reduced motion or when the card is off screen.
 */

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { FocusKind } from '@/lib/content/types';

export interface DemoProps {
  play: number;
  still: boolean;
}

/**
 * Steps through 0..n-1 on a timer while running; also returns the raw count.
 * The card remounts a demo (via `key`) to replay it from the start.
 */
function useTickerCount(n: number, ms: number, still: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setCount((c) => c + 1), ms);
    return () => clearInterval(id);
  }, [ms, still]);
  return { tick: still ? n - 1 : count % n, count };
}

function useTicker(n: number, ms: number, still: boolean, play: number) {
  void play;
  return useTickerCount(n, ms, still).tick;
}

const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn('font-mono text-[10px] tracking-wide uppercase', className)}>
    {children}
  </span>
);

/* ---------------------------------------------------------------- RAG */

const RAG_VARIANTS = ['Naive RAG', 'Hybrid search', 'Re-ranked', 'Agentic RAG'];

function RagDemo({ play, still }: DemoProps) {
  // 0 query, 1 search, 2 retrieve, 3 answer
  void play;
  const { tick: phase, count } = useTickerCount(4, 1100, still);
  const variant = Math.floor(count / 4) % RAG_VARIANTS.length;
  const hits = [1, 3];

  return (
    <div className="flex h-full items-center gap-3 px-4">
      <div className="flex w-20 flex-col gap-1.5">
        <Label className="text-muted">Query</Label>
        <motion.div
          className="bg-accent-soft border-accent/40 rounded-md border px-2 py-1.5"
          animate={{ scale: phase === 0 ? [1, 1.05, 1] : 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="bg-accent/70 h-1.5 w-full rounded" />
          <div className="bg-accent/40 mt-1 h-1.5 w-2/3 rounded" />
        </motion.div>
        <Label className="text-signal mt-1 truncate">{RAG_VARIANTS[variant]}</Label>
      </div>

      <div className="flex flex-1 flex-col gap-1">
        {[0, 1, 2, 3, 4].map((i) => {
          const hit = hits.includes(i);
          const lit = hit && phase >= 2;
          return (
            <motion.div
              key={i}
              className={cn(
                'flex h-4 items-center gap-1 rounded border px-1.5 transition-colors duration-300',
                lit ? 'border-signal bg-signal-soft' : 'border-border bg-surface-2'
              )}
              animate={phase === 1 ? { x: [0, 3, 0] } : { x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
            >
              <div className={cn('h-1 rounded', lit ? 'bg-signal w-3/4' : 'bg-border-strong w-1/2')} />
            </motion.div>
          );
        })}
      </div>

      <div className="flex w-20 flex-col gap-1.5">
        <Label className="text-muted">Answer</Label>
        <div className="border-border bg-surface-2 rounded-md border px-2 py-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="bg-fg/60 mt-1 h-1.5 rounded first:mt-0"
              initial={false}
              animate={{ width: phase === 3 ? ['0%', `${90 - i * 20}%`] : '0%' }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            />
          ))}
          <motion.div
            className="text-signal mt-1 font-mono text-[9px]"
            animate={{ opacity: phase === 3 ? 1 : 0 }}
          >
            [2][4]
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Agents */

const WORKERS = [
  { label: 'Search', x: 18 },
  { label: 'Code', x: 50 },
  { label: 'Review', x: 82 },
];

function AgentsDemo({ play, still }: DemoProps) {
  const active = useTicker(WORKERS.length + 1, 900, still, play);
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 100 60" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        {WORKERS.map((w, i) => (
          <line
            key={w.label}
            x1="50"
            y1="16"
            x2={w.x}
            y2="46"
            className={cn('transition-colors duration-300', active === i ? 'stroke-accent' : 'stroke-border-strong')}
            strokeWidth="0.6"
            strokeDasharray="2 1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {!still && active < WORKERS.length && (
        <motion.span
          key={`${active}-${play}`}
          className="bg-accent absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_10px_var(--accent)]"
          initial={{ left: '50%', top: '27%' }}
          animate={{ left: [`50%`, `${WORKERS[active].x}%`, '50%'], top: ['27%', '77%', '27%'] }}
          transition={{ duration: 0.85, ease: 'easeInOut' }}
        />
      )}
      <div className="absolute top-[27%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="border-accent bg-surface text-fg-strong rounded-md border px-2 py-1 text-[11px] font-medium">
          Planner
        </div>
      </div>
      {WORKERS.map((w, i) => (
        <div
          key={w.label}
          className="absolute top-[77%] -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${w.x}%` }}
        >
          <div
            className={cn(
              'rounded-md border px-2 py-1 text-[11px] transition-colors duration-300',
              active === i ? 'border-accent text-fg-strong bg-accent-soft' : 'border-border text-muted bg-surface-2'
            )}
          >
            {w.label}
          </div>
        </div>
      ))}
      <Label className="text-muted absolute top-2 right-3">
        {active < WORKERS.length ? `step ${active + 1}/3` : 'done'}
      </Label>
    </div>
  );
}

/* --------------------------------------------------------- Multimodal */

const MODES = ['Text', 'Image', 'Audio'] as const;

function ModeIcon({ mode }: { mode: (typeof MODES)[number] }) {
  if (mode === 'Text')
    return (
      <div className="flex w-6 flex-col gap-0.5">
        <div className="bg-fg/60 h-1 w-full rounded" />
        <div className="bg-fg/60 h-1 w-4/5 rounded" />
        <div className="bg-fg/60 h-1 w-3/5 rounded" />
      </div>
    );
  if (mode === 'Image')
    return (
      <svg viewBox="0 0 24 18" className="h-4 w-6">
        <rect x="0.5" y="0.5" width="23" height="17" rx="2" className="fill-none stroke-current" />
        <path d="M2 15 L9 8 L14 13 L17 10 L22 15 Z" className="fill-current opacity-60" />
      </svg>
    );
  return (
    <div className="flex h-4 items-center gap-0.5">
      {[3, 7, 12, 6, 9, 4].map((h, i) => (
        <div key={i} className="w-0.5 rounded bg-current" style={{ height: h }} />
      ))}
    </div>
  );
}

function MultimodalDemo({ play, still }: DemoProps) {
  const phase = useTicker(4, 1000, still, play);
  return (
    <div className="flex h-full items-center justify-between gap-2 px-4">
      <div className="flex flex-col gap-2">
        {MODES.map((m, i) => (
          <motion.div
            key={m}
            className={cn(
              'flex h-8 w-16 items-center justify-center rounded-md border transition-colors duration-300',
              phase === i ? 'border-accent text-accent bg-accent-soft' : 'border-border text-muted bg-surface-2'
            )}
            animate={phase === i && !still ? { x: [0, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ModeIcon mode={m} />
          </motion.div>
        ))}
      </div>
      <svg viewBox="0 0 40 60" className="h-24 w-10 shrink-0">
        {[10, 30, 50].map((y, i) => (
          <path
            key={y}
            d={`M0 ${y} C 20 ${y}, 20 30, 40 30`}
            className={cn('fill-none transition-colors duration-300', phase === i || phase === 3 ? 'stroke-accent' : 'stroke-border-strong')}
            strokeWidth="1"
          />
        ))}
      </svg>
      <div className="flex flex-col items-center gap-1.5">
        <div className="grid grid-cols-4 gap-0.5">
          {Array.from({ length: 16 }, (_, i) => (
            <motion.div
              key={i}
              className="bg-signal h-2.5 w-2.5 rounded-sm"
              animate={{ opacity: phase === 3 ? [0.2, 0.25 + ((i * 37) % 70) / 100] : 0.15 + ((i * 13) % 30) / 100 }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.05 }}
            />
          ))}
        </div>
        <Label className="text-muted">One model</Label>
      </div>
    </div>
  );
}

/* --------------------------------------------------- Structured output */

const FIELDS = [
  ['name', '"Riya Shah"'],
  ['role', '"Backend"'],
  ['years', '4'],
];

function StructuredDemo({ play, still }: DemoProps) {
  const phase = useTicker(FIELDS.length + 2, 800, still, play);
  return (
    <div className="flex h-full items-center gap-3 px-4">
      <div className="border-border bg-surface-2 flex-1 rounded-md border p-2">
        <Label className="text-muted">Free text</Label>
        <p className="text-muted mt-1 text-[11px] leading-snug">
          &ldquo;Riya&apos;s a backend dev, been doing it about four years...&rdquo;
        </p>
      </div>
      <div className="border-border bg-surface-2 flex-1 rounded-md border p-2 font-mono text-[11px] leading-5">
        <span className="text-muted">{'{'}</span>
        {FIELDS.map(([k, v], i) => {
          const shown = phase > i;
          return (
            <motion.div
              key={k}
              className="flex items-center gap-1 pl-2"
              initial={false}
              animate={{ opacity: shown ? 1 : 0.15, x: shown ? 0 : -6 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-signal">{k}</span>
              <span className="text-muted">:</span>
              <span className="text-fg truncate">{v}</span>
              {shown && <span className="text-ok ml-auto">✓</span>}
            </motion.div>
          );
        })}
        <span className="text-muted">{'}'}</span>
        <motion.div
          className="text-ok mt-0.5 text-[10px]"
          animate={{ opacity: phase >= FIELDS.length + 1 ? 1 : 0 }}
        >
          schema valid
        </motion.div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Guardrails */

const TOKENS = [
  { text: 'Summarise', ok: true },
  { text: 'this report', ok: true },
  { text: 'leak API key', ok: false },
  { text: 'in 3 bullets', ok: true },
];

function GuardrailsDemo({ play, still }: DemoProps) {
  const active = useTicker(TOKENS.length + 1, 1000, still, play);
  return (
    <div className="flex h-full items-center gap-3 px-4">
      <div className="flex flex-1 flex-col gap-1.5">
        {TOKENS.map((t, i) => {
          const checked = active > i;
          return (
            <motion.div
              key={t.text}
              className={cn(
                'flex items-center justify-between rounded-md border px-2 py-1 text-[11px] transition-colors duration-300',
                !checked && 'border-border text-muted bg-surface-2',
                checked && t.ok && 'border-ok/50 text-fg',
                checked && !t.ok && 'border-bad/60 text-bad line-through'
              )}
              animate={active === i + 1 && !t.ok && !still ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="truncate">{t.text}</span>
              {checked && (
                <span className={t.ok ? 'text-ok' : 'text-bad'}>{t.ok ? 'pass' : 'blocked'}</span>
              )}
            </motion.div>
          );
        })}
      </div>
      <div className="flex w-16 flex-col items-center gap-1">
        <svg viewBox="0 0 24 28" className="text-accent h-10 w-9">
          <path
            d="M12 1 L22 5 V13 C22 20 17 25 12 27 C7 25 2 20 2 13 V5 Z"
            className="fill-accent-soft stroke-current"
            strokeWidth="1.5"
          />
          <path d="M8 14 L11 17 L16 10" className="fill-none stroke-current" strokeWidth="1.8" />
        </svg>
        <Label className="text-muted text-center">Policy check</Label>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Evals */

const ROUNDS = [true, true, false, true, true, true, false, true];

function EvalsDemo({ play, still }: DemoProps) {
  const shown = useTicker(ROUNDS.length + 2, 450, still, play);
  const done = Math.min(shown, ROUNDS.length);
  const wins = ROUNDS.slice(0, done).filter(Boolean).length;
  const pct = done ? Math.round((wins / done) * 100) : 0;
  return (
    <div className="flex h-full flex-col justify-center gap-2.5 px-4">
      <div className="flex items-baseline justify-between">
        <Label className="text-muted">Eval run · v2 prompt</Label>
        <span className="text-fg-strong font-mono text-sm tabular-nums">
          {wins}
          <span className="text-muted">/{ROUNDS.length}</span>
        </span>
      </div>
      <div className="grid grid-cols-8 gap-1">
        {ROUNDS.map((win, i) => (
          <motion.div
            key={i}
            className={cn(
              'h-6 rounded-sm border transition-colors duration-200',
              i >= done && 'border-border bg-surface-2',
              i < done && win && 'border-ok/60 bg-ok/20',
              i < done && !win && 'border-bad/60 bg-bad/20'
            )}
            animate={i === done - 1 && !still ? { scaleY: [0.6, 1] } : { scaleY: 1 }}
            transition={{ duration: 0.2 }}
          />
        ))}
      </div>
      <div className="bg-surface-2 h-1.5 overflow-hidden rounded-full">
        <motion.div
          className="bg-accent h-full rounded-full"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="flex justify-between">
        <Label className="text-muted">faithfulness · relevance</Label>
        <Label className="text-fg tabular-nums">{pct}% pass</Label>
      </div>
    </div>
  );
}

export const DEMOS: Record<FocusKind, (props: DemoProps) => React.ReactElement> = {
  rag: RagDemo,
  agents: AgentsDemo,
  multimodal: MultimodalDemo,
  'structured-output': StructuredDemo,
  guardrails: GuardrailsDemo,
  evals: EvalsDemo,
};
