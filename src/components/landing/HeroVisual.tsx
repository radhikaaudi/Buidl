'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
import { Counter } from './Counter';

interface Row {
  name: string;
  meta: string;
  amount: string;
  tag: string;
  tone: 'emerald' | 'amber' | 'rose' | 'slate';
}

const ROWS: Row[] = [
  {
    name: 'Bharat Auto Components',
    meta: '64% of your book · 180d overdue',
    amount: '₹14,24,000',
    tag: 'Tax angle',
    tone: 'amber',
  },
  {
    name: 'Sterling Engineering',
    meta: '13% of your book · 223d overdue',
    amount: '₹2,88,500',
    tag: 'Tax angle',
    tone: 'amber',
  },
  {
    name: 'Kesari Industries',
    meta: 'always pays · 47d overdue',
    amount: '₹1,09,500',
    tag: 'Leave alone',
    tone: 'emerald',
  },
  {
    name: 'Pinnacle Motors',
    meta: '2% of your book · 217d overdue',
    amount: '₹38,500',
    tag: 'Formal notice',
    tone: 'rose',
  },
];

const TONES: Record<Row['tone'], string> = {
  emerald: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-300 ring-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-300 ring-rose-500/25',
  slate: 'bg-white/5 text-slate-400 ring-white/10',
};

/** Rows stream in, then each posture resolves. */
const LIST: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.55 } },
};

const ROW: Variants = {
  hidden: { opacity: 0, x: 16 },
  // 420ms sits inside the 300–450ms band for a stagger list; 500ms read as
  // slightly sluggish once four rows were queued behind each other.
  show: { opacity: 1, x: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } },
};

/** How long the agent "thinks" before the verdicts land. */
const DECIDE_AFTER_MS = 1650;

/**
 * An honest mock of the real product screen — same numbers the app produces.
 *
 * The sequence is the point. Rows arrive, every posture badge sits in a visible
 * "deciding" state, and then the verdicts resolve one by one — including the
 * inversion the product exists to make: the 64% buyer is handled gently while
 * the 2% buyer gets a formal notice. A static screenshot cannot show a decision
 * being made; this can, and that decision *is* the product.
 *
 * The badge slot is a fixed width because "deciding" and "Formal notice" are
 * different lengths, and a row that reflows as its verdict lands looks broken
 * rather than deliberate.
 */
export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [decided, setDecided] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDecided(true), DECIDE_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  // Drifts the panel a little slower than the page. Small on purpose — enough to
  // feel dimensional, not enough to notice as an effect.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const parallax = useTransform(scrollYProgress, [0, 1], [28, -28]);

  // Pointer tilt. Springs so the panel settles instead of snapping to the
  // cursor, which is what separates "premium" from "twitchy".
  const rotateX = useSpring(0, { stiffness: 130, damping: 20 });
  const rotateY = useSpring(0, { stiffness: 130, damping: 20 });

  return (
    <motion.div ref={ref} style={{ y: parallax }} className="relative">
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2rem] bg-emerald-500/8 blur-3xl"
      />

      <motion.div
        onPointerMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const px = (event.clientX - bounds.left) / bounds.width - 0.5;
          const py = (event.clientY - bounds.top) / bounds.height - 0.5;
          rotateY.set(px * 9);
          rotateX.set(-py * 9);
        }}
        onPointerLeave={() => {
          rotateX.set(0);
          rotateY.set(0);
        }}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ rotateX, rotateY, transformPerspective: 1200 }}
        className="relative rounded-2xl border border-white/10 bg-[#0b0f14] shadow-2xl shadow-black/60"
      >
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-white/5 px-5 py-3.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="ml-3 font-mono text-[11px] text-muted">due45.app/app</span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 ring-1 ring-emerald-500/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            agent running
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs uppercase tracking-wider text-muted">
            Your buyers are holding
          </p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-[2.6rem]">
            <Counter to={2222500} prefix="₹" indian immediate durationMs={2200} />
          </p>
          <p className="mt-1 text-base font-semibold text-amber-400 sm:text-lg">
            + <Counter to={157212} prefix="₹" indian immediate durationMs={2600} /> you are
            legally owed on top
          </p>

          <motion.div
            variants={LIST}
            initial="hidden"
            animate="show"
            className="mt-6 space-y-2 border-t border-white/5 pt-5"
          >
            {ROWS.map((row, i) => (
              <motion.div
                key={row.name}
                variants={ROW}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-200">{row.name}</p>
                  <p className="truncate text-[11px] text-muted">{row.meta}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  {/* Fixed slot: the verdict must not reflow the row. */}
                  <div className="flex w-[6.75rem] justify-end">
                    <AnimatePresence mode="wait" initial={false}>
                      {decided ? (
                        <motion.span
                          key="verdict"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          /* No stagger here. mode="wait" holds the enter until
                             the exit finishes, and the exit is already
                             staggered — delaying both would double-count it. */
                          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${TONES[row.tone]}`}
                        >
                          {row.tag}
                        </motion.span>
                      ) : (
                        <motion.span
                          key="thinking"
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15, delay: i * 0.14 }}
                          className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted ring-1 ring-white/10"
                        >
                          <span className="thinking-dot h-1 w-1 rounded-full bg-slate-500" />
                          deciding
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <span className="w-[5.5rem] text-right text-sm tabular-nums text-slate-300">
                    {row.amount}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={decided ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.5, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5"
          >
            <p className="text-[10px] font-medium uppercase tracking-wider text-emerald-400">
              Risk Judge · decided just now
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
              &ldquo;64% of your receivables sit with this buyer, so the relationship comes
              first. Their finance team has a tax reason to release payment — lead with 43B(h),
              not pressure.&rdquo;
            </p>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
