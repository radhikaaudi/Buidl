'use client';

import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Stagger, in ms. Use index * 80 for a list. */
  delay?: number;
  /** Render as something other than a div. */
  as?: ElementType;
  className?: string;
  id?: string;
}

/**
 * Fades and lifts its children in when they first enter the viewport.
 *
 * One observer per element, disconnected after firing — reveals should never
 * replay on scroll-up, and leaving observers attached to a long page is a slow
 * leak. Falls back to visible if IntersectionObserver is missing, so content is
 * never trapped behind a feature check.
 */
export function Reveal({ children, delay = 0, as: Tag = 'div', className = '', id }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
