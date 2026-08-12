'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Reading-progress hairline for the sticky nav.
 *
 * `scrollYProgress` is 0→1 over the whole document. Feeding it through a spring
 * stops the bar twitching on trackpads and momentum scroll, which otherwise
 * makes a 1px line look broken.
 *
 * scaleX on a fixed-width element is a compositor-only transform, so this costs
 * nothing per frame — animating `width` here would force layout on every
 * scroll event.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-emerald-500/0 via-emerald-400 to-emerald-400/80"
    />
  );
}
