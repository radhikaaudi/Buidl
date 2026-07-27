import type { Posture } from './types';

/** Full rupee amount with Indian digit grouping: ₹18,40,000 */
export function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

/** Compact form for headline figures: ₹22.2L, ₹1.4Cr */
export function inrShort(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e7) return `₹${(n / 1e7).toFixed(2)}Cr`;
  if (abs >= 1e5) return `₹${(n / 1e5).toFixed(2)}L`;
  if (abs >= 1e3) return `₹${(n / 1e3).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[Number(m) - 1]} ${y}`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/** Tailwind classes per posture. Deliberately: softer postures read calmer. */
export const POSTURE_STYLE: Record<Posture, string> = {
  never_contact: 'bg-white/[0.06] text-slate-400 ring-white/10',
  leave_alone: 'bg-emerald-950 text-emerald-300 ring-emerald-900',
  gentle: 'bg-sky-950 text-sky-300 ring-sky-900',
  tax_angle: 'bg-amber-950 text-amber-300 ring-amber-900',
  formal: 'bg-rose-950 text-rose-300 ring-rose-900',
};

export const AGENT_STYLE: Record<string, string> = {
  Calculator: 'text-sky-400',
  RiskJudge: 'text-amber-400',
  Writer: 'text-violet-400',
  Analyst: 'text-emerald-400',
  System: 'text-slate-500',
};
