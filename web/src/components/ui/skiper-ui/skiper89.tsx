'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { cn } from '@/lib/utils';

type ScrollProgressProps = {
  className?: string;
};

export function ScrollProgress({ className }: ScrollProgressProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-x-0 top-[68px] z-30 h-0.5 bg-line', className)}
    >
      <motion.div
        className="h-full origin-left bg-amber"
        style={{ scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress }}
      />
    </div>
  );
}

/**
 * Skiper 89 ScrollProgress, React + motion
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 *
 * Source: Skiper UI, https://skiper-ui.com
 */
