'use client';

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

/** An honest mock of the real product screen — same numbers the app produces. */
export function HeroVisual() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2rem] bg-emerald-500/8 blur-3xl"
      />

      <div className="relative rounded-2xl border border-white/10 bg-[#0b0f14] shadow-2xl shadow-black/60">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-white/5 px-5 py-3.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="ml-3 font-mono text-[11px] text-slate-600">due45.app/app</span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 ring-1 ring-emerald-500/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            agent running
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Your buyers are holding
          </p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-[2.6rem]">
            <Counter to={2222500} prefix="₹" indian immediate durationMs={2200} />
          </p>
          <p className="mt-1 text-base font-semibold text-amber-400 sm:text-lg">
            + <Counter to={157212} prefix="₹" indian immediate durationMs={2600} /> you are
            legally owed on top
          </p>

          <div className="mt-6 space-y-2 border-t border-white/5 pt-5">
            {ROWS.map((row, i) => (
              <div
                key={row.name}
                className="slide-in-row flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]"
                style={{ animationDelay: `${700 + i * 160}ms` }}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-200">{row.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{row.meta}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${TONES[row.tone]}`}
                  >
                    {row.tag}
                  </span>
                  <span className="w-[5.5rem] text-right text-sm tabular-nums text-slate-300">
                    {row.amount}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div
            className="slide-in-row mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5"
            style={{ animationDelay: '1500ms' }}
          >
            <p className="text-[10px] font-medium uppercase tracking-wider text-emerald-400">
              Risk Judge · decided just now
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
              &ldquo;64% of your receivables sit with this buyer, so the relationship comes
              first. Their finance team has a tax reason to release payment — lead with 43B(h),
              not pressure.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
