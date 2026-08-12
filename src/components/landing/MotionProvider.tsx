'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * Motion's global config for the landing page.
 *
 * `reducedMotion="user"` is the reason none of the animated components below
 * branch on a media query themselves. When the OS setting is on, Motion drops
 * transform and layout animations across every descendant while still allowing
 * opacity — so text fades in rather than sliding, and nothing is ever left
 * invisible because an animation was suppressed.
 *
 * Purely-CSS animations (the marquee, the aurora drift, the pulsing dot) sit
 * outside Motion's reach and are handled by the prefers-reduced-motion block in
 * globals.css instead.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
