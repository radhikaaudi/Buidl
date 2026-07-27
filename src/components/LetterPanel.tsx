'use client';

import { useState } from 'react';
import type { BuyerAssessment, GeneratedLetter } from '@/lib/types';
import { POSTURE_LABEL } from '@/lib/types';
import { POSTURE_STYLE } from '@/lib/format';

interface Props {
  buyer: BuyerAssessment;
  letter: GeneratedLetter;
  onClose: () => void;
}

export function LetterPanel({ buyer, letter, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  const fullText = `Subject: ${letter.subject}\n\n${letter.body}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#05070a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-white">{buyer.buyer}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`rounded-full px-2 py-0.5 font-medium ring-1 ${POSTURE_STYLE[buyer.posture]}`}
              >
                {POSTURE_LABEL[buyer.posture]}
              </span>
              <span className="text-slate-500">{letter.channel}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1 text-sm text-slate-400 transition hover:bg-white/5"
          >
            Close
          </button>
        </div>

        {letter.rationale && (
          <div className="border-b border-white/10 bg-violet-950/20 px-5 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-violet-400">
              Why the agent wrote it this way
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">{letter.rationale}</p>
          </div>
        )}

        <div className="p-5">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="border-b border-white/10 pb-3 text-sm font-medium text-slate-200">
              {letter.subject}
            </p>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-300">
              {letter.body}
            </pre>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={copy}
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-[#05070a] transition hover:bg-white"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
            <a
              href={`mailto:?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
            >
              Open in email
            </a>
            <p className="text-xs text-slate-600">
              Review before sending — it goes out from your address, in your name.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
