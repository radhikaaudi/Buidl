'use client';

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Seconds for one full pass. Higher is slower. */
  durationSec?: number;
  /** Stop while the pointer is over it, so labels stay readable. */
  pauseOnHover?: boolean;
  /**
   * How many times to repeat the children inside each track.
   *
   * A track must be at least as wide as its container, or translating it by
   * -100% moves it fully off-screen before the next copy arrives and you get a
   * visible gap mid-loop. A handful of short labels does not fill a 1152px
   * container on its own, so repeat until it does.
   */
  repeat?: number;
  className?: string;
}

/**
 * Scrolls its children horizontally, forever.
 *
 * The track holds two identical copies and translates by exactly -50%, so at the
 * end of a pass copy two sits precisely where copy one started and the loop has
 * no visible seam. That is the whole trick — it only works because both copies
 * render the same content at the same width.
 *
 * Driven by a CSS keyframe rather than Motion on purpose: this runs for as long
 * as the page is open, and a compositor-only transform costs nothing per frame
 * where a JS-driven loop would keep the main thread awake indefinitely.
 *
 * The second copy is aria-hidden — a screen reader should hear the list once.
 * The prefers-reduced-motion block in globals.css halts the animation and lets
 * the row wrap statically.
 */
export function Marquee({
  children,
  durationSec = 32,
  pauseOnHover = true,
  repeat = 2,
  className,
}: Props) {
  // aria-hidden goes on the track itself, not a wrapper — the reduced-motion
  // rules in globals.css select the duplicate by that attribute.
  const track = (hidden: boolean) => (
    <div
      aria-hidden={hidden || undefined}
      className={cn(
        'marquee-track flex shrink-0 items-center',
        pauseOnHover && 'group-hover:[animation-play-state:paused]',
      )}
      style={{ animationDuration: `${durationSec}s` }}
    >
      {Array.from({ length: repeat }, (_, i) => (
        // Index keys are correct here: this is the same content deliberately
        // repeated, and the list never reorders.
        <div key={i} className="marquee-group flex shrink-0 items-center">
          {children}
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        'marquee group relative flex overflow-hidden',
        // Fade the edges so items enter and leave rather than being chopped off.
        '[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]',
        className,
      )}
    >
      {track(false)}
      {/* A screen reader should hear the list once. */}
      {track(true)}
    </div>
  );
}
