'use client';

import { useEffect, useRef } from 'react';

interface Props {
  to: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Indian digit grouping (1,57,212) rather than Western (157,212). */
  indian?: boolean;
  className?: string;
  /** Count as soon as mounted instead of waiting to be scrolled into view. */
  immediate?: boolean;
}

/**
 * Counts up to `to` when scrolled into view.
 *
 * Two deliberate choices:
 *
 *  - The animation writes `textContent` directly rather than going through
 *    React state. A state update per frame is 60 re-renders a second for a
 *    number that nothing else depends on.
 *
 *  - The final value is what renders on the server, so the number is correct
 *    with JS disabled, there is no hydration mismatch, and the layout never
 *    shifts when the animation starts.
 */
export function Counter({
  to,
  durationMs = 1800,
  prefix = '',
  suffix = '',
  decimals = 0,
  indian = false,
  className = '',
  immediate = false,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const format = (n: number) =>
      prefix +
      n.toLocaleString(indian ? 'en-IN' : 'en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }) +
      suffix;

    let frame = 0;
    let start = 0;

    const run = () => {
      const tick = (now: number) => {
        if (!start) start = now;
        const t = Math.min((now - start) / durationMs, 1);
        // easeOutExpo — quick off the line, long settle. Reads as "counting up".
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        el.textContent = format(to * eased);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if (immediate || typeof IntersectionObserver === 'undefined') {
      el.textContent = format(0);
      run();
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        el.textContent = format(0);
        run();
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, durationMs, prefix, suffix, decimals, indian, immediate]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {to.toLocaleString(indian ? 'en-IN' : 'en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}
