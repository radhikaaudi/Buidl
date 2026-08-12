'use client';

import { motion, useMotionTemplate, useMotionValue } from 'motion/react';
import { cn } from '@/lib/utils';
import type { PointerEvent, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Card styling — border, background, padding. This element *is* the card. */
  className?: string;
  /** Hover lift in px. */
  lift?: number;
}

/**
 * A card with a soft emerald glow that follows the pointer.
 *
 * Two motion values track the pointer in element-local coordinates and feed a
 * `radial-gradient` through `useMotionTemplate`. Writing the gradient from
 * motion values keeps the whole effect off the React render path — no state, no
 * re-render per mousemove, just a style string updated on the animation frame.
 *
 * The glow starts parked far off-element so nothing shows until the pointer has
 * actually been somewhere, which avoids a flash in the top-left on first paint.
 *
 * This element replaces the card container rather than wrapping one — pass the
 * border/background/padding classes in, or you get two nested rounded boxes.
 * It keeps the plain `group` name so existing `group-hover:` utilities on
 * children (the feature icons scale on hover) keep working.
 */
export function SpotlightCard({ children, className, lift = 4 }: Props) {
  const x = useMotionValue(-9999);
  const y = useMotionValue(-9999);

  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${x}px ${y}px, rgba(16,185,129,0.11), transparent 72%)`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - bounds.left);
    y.set(event.clientY - bounds.top);
  }

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      whileHover={{ y: -lift }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={cn('group relative h-full overflow-hidden rounded-2xl', className)}
    >
      <motion.div
        aria-hidden
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative flex h-full flex-col">{children}</div>
    </motion.div>
  );
}
