'use client';

import { MotionConfig } from 'framer-motion';

/** Makes every Framer Motion animation follow the visitor's reduced-motion setting. */
export default function ReducedMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
