'use client';

import { useState } from 'react';
import type { BuyerAssessment } from '@/lib/types';
import { POSTURE_LABEL } from '@/lib/types';
import { formatDate, inr, POSTURE_STYLE } from '@/lib/format';

interface Props {
  buyer: BuyerAssessment;
  onDraft: (buyer: BuyerAssessment) => void;
  drafting: boolean;
}

export function BuyerCard({ buyer, onDraft, drafting }: Props) {
  const [open, setOpen] = useState(false);
  const [showWorkings, setShowWorkings] = useState<string | null>(null);

  const canWrite = buyer.posture !== 'never_contact' && buyer.posture !== 'leave_alone';
  const lowConfidence = buyer.confidence < 0.6;

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02]">
      <div className="flex flex-wrap items-start gap-4 p-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-semibold text-white">{buyer.buyer}</h3>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${POSTURE_STYLE[buyer.posture]}`}
            >
              {POSTURE_LABEL[buyer.posture]}
            </span>
            {lowConfidence && (
              <span className="rounded-full bg-orange-950 px-2 py-0.5 text-xs font-medium text-orange-300 ring-1 ring-orange-900">
                needs your call
              </span>
            )}
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-400">{buyer.reasoning}</p>

          <p className="mt-2 text-sm text-slate-500">
            <span className="text-slate-400">Next: </span>
            {buyer.recommendedAction}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
            <span>{buyer.invoices.length} invoice(s)</span>
            <span>oldest {buyer.oldestDaysOverdue}d overdue</span>
            <span>{Math.round(buyer.concentration * 100)}% of your receivables</span>
            <span>confidence {buyer.confidence.toFixed(2)}</span>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xl font-semibold tabular-nums text-white">
            {inr(buyer.totalOutstanding)}
          </div>
          <div className="text-sm tabular-nums text-amber-400">
            + {inr(buyer.totalInterest)} interest
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              onClick={() => setOpen((v) => !v)}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/5"
            >
              {open ? 'Hide' : 'Invoices'}
            </button>
            <button
              onClick={() => onDraft(buyer)}
              disabled={!canWrite || drafting}
              title={
                canWrite ? undefined : 'No letter is appropriate for this buyer.'
              }
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#05070a] transition hover:bg-white disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-slate-600"
            >
              {drafting ? 'Drafting…' : 'Draft letter'}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 px-4 py-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="pb-2 font-medium">Invoice</th>
                <th className="pb-2 font-medium">Dated</th>
                <th className="pb-2 font-medium">Due by (statutory)</th>
                <th className="pb-2 text-right font-medium">Overdue</th>
                <th className="pb-2 text-right font-medium">Outstanding</th>
                <th className="pb-2 text-right font-medium">Interest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {buyer.invoices.map((inv) => (
                <tr key={inv.id} className="text-slate-300">
                  <td className="py-2 font-mono text-xs">{inv.invoiceNumber}</td>
                  <td className="py-2 text-slate-400">{formatDate(inv.invoiceDate)}</td>
                  <td className="py-2 text-slate-400">{formatDate(inv.appointedDay)}</td>
                  <td className="py-2 text-right tabular-nums">
                    {inv.daysOverdue > 0 ? `${inv.daysOverdue}d` : '—'}
                  </td>
                  <td className="py-2 text-right tabular-nums">{inr(inv.outstanding)}</td>
                  <td className="py-2 text-right tabular-nums">
                    <button
                      onClick={() =>
                        setShowWorkings(showWorkings === inv.id ? null : inv.id)
                      }
                      className="text-amber-400 underline decoration-dotted underline-offset-2 hover:text-amber-300"
                    >
                      {inr(inv.interest.interest)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {showWorkings && (
            <div className="mt-3 rounded-lg border border-white/10 bg-[#05070a] p-3">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                How this was calculated
              </p>
              <ol className="space-y-1 text-xs leading-relaxed text-slate-400">
                {buyer.invoices
                  .find((i) => i.id === showWorkings)
                  ?.interest.workings.map((w, i) => (
                    <li key={i}>
                      <span className="mr-2 text-slate-600">{i + 1}.</span>
                      {w}
                    </li>
                  ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
