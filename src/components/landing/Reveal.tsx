'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Stagger, in ms. Use index * 80 for a list. */
  delay?: number;
  className?: string;
  id?: string;
}

/**
 * Fades and lifts its children in the first time they enter the viewport.
 *
 * `whileInView` with `once: true` replaces what used to be a hand-rolled
 * IntersectionObserver plus a CSS class swap in globals.css. Same behaviour and
 * the same easing curve, but the curve now lives next to the thing it eases and
 * Motion owns observer teardown.
 *
 * `delay` stays in milliseconds so all 23 existing call sites keep working
 * untouched — Motion wants seconds, hence the division.
 *
 * Reduced motion is handled globally by <MotionProvider>, which sets
 * reducedMotion="user". Motion then drops the transform and keeps the fade, so
 * content still appears and nothing slides. No branch needed here.
 */
export function Reveal({ children, delay = 0, className, id }: Props) {
  return (
    <motion.div
      id={id}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.7, delay: delay / 1000, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
