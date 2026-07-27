'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BuyerCard } from '@/components/BuyerCard';
import { LetterPanel } from '@/components/LetterPanel';
import { ConnectPanel } from '@/components/ConnectPanel';
import { DEMO_SUPPLIER } from '@/lib/seed';
import { DEFAULT_BANK_RATE } from '@/lib/interest';
import { AGENT_STYLE, formatTime, inr, inrShort } from '@/lib/format';
import type {
  AnalysisResult,
  BuyerAssessment,
  GeneratedLetter,
  Invoice,
} from '@/lib/types';

type Stage = 'idle' | 'analysing' | 'done';

export default function Home() {
  const [stage, setStage] = useState<Stage>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [supplierName, setSupplierName] = useState(DEMO_SUPPLIER);
  const [bankRate, setBankRate] = useState(DEFAULT_BANK_RATE);
  const [showLog, setShowLog] = useState(false);
  const [drafting, setDrafting] = useState<string | null>(null);
  const [openLetter, setOpenLetter] = useState<{
    buyer: BuyerAssessment;
    letter: GeneratedLetter;
  } | null>(null);

  function reset() {
    setResult(null);
    setStage('idle');
    setError(null);
    setWarnings([]);
    setShowLog(false);
  }

  async function analyse(invoices: Invoice[]) {
    setStage('analysing');
    setError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoices, bankRate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Analysis failed.');
      setResult(data as AnalysisResult);
      setStage('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStage('idle');
    }
  }

  async function draftLetter(buyer: BuyerAssessment) {
    setDrafting(buyer.buyer);
    try {
      const res = await fetch('/api/letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyer, supplierName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Could not draft the letter.');
      setOpenLetter({ buyer, letter: data.letter });
      if (data.log && result) {
        setResult({ ...result, log: [...result.log, ...data.log] });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setDrafting(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#05070a] text-slate-200">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/" className="text-2xl font-bold tracking-tight text-white">
              DUE<span className="text-emerald-400">45</span>
            </Link>
            <p className="mt-1 text-sm text-slate-400">
              Get paid what you are owed — including the interest the law already gives you.
            </p>
          </div>
          {result && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={reset}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Start over
              </button>
              <button
                onClick={() => setShowLog((v) => !v)}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                {showLog ? 'Hide' : 'Show'} decision log ({result.log.length})
              </button>
            </div>
          )}
        </header>

        {stage === 'idle' && !result && (
          <ConnectPanel
            onInvoices={(invoices, w) => {
              setWarnings(w);
              setError(null);
              void analyse(invoices);
            }}
            onError={(m) => setError(m)}
          />
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-rose-900 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-900 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
            <p className="font-medium">Some rows needed attention:</p>
            <ul className="mt-1 list-inside list-disc space-y-0.5 text-amber-300/80">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {stage === 'analysing' && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-emerald-400" />
            <p className="mt-4 text-sm text-slate-400">
              Calculating statutory interest and deciding how hard each buyer can be pushed…
            </p>
          </div>
        )}

        {result && stage === 'done' && (
          <>
            <section className="mt-8 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-6 sm:p-8">
              <p className="text-sm text-slate-400">Your buyers are holding</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-4xl font-bold tracking-tight tabular-nums text-white sm:text-5xl">
                  {inr(result.summary.totalOutstanding)}
                </span>
                <span className="text-lg font-medium tabular-nums text-amber-400">
                  + {inr(result.summary.totalInterest)} you are legally owed on top
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:grid-cols-4">
                <Stat label="Total claim" value={inrShort(result.summary.totalClaim)} />
                <Stat label="Invoices" value={String(result.summary.invoiceCount)} />
                <Stat label="Buyers" value={String(result.summary.buyerCount)} />
                <Stat label="Worst overdue" value={`${result.summary.worstDaysOverdue}d`} />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5">
                <label className="flex items-center gap-2 text-xs text-slate-500">
                  Your business name
                  <input
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-56 rounded-lg border border-white/10 bg-[#05070a] px-2.5 py-1.5 text-sm text-slate-200 outline-none focus:border-emerald-500/40"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-500">
                  RBI bank rate %
                  <input
                    type="number"
                    step="0.25"
                    value={bankRate}
                    onChange={(e) => setBankRate(Number(e.target.value))}
                    className="w-20 rounded-lg border border-white/10 bg-[#05070a] px-2.5 py-1.5 text-sm tabular-nums text-slate-200 outline-none focus:border-emerald-500/40"
                  />
                </label>
                <button
                  onClick={() => result && void analyse(result.buyers.flatMap((b) => b.invoices))}
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/5"
                >
                  Recalculate
                </button>
              </div>

              {result.degraded && (
                <p className="mt-4 rounded-lg border border-white/10 bg-[#05070a] px-3 py-2 text-xs text-slate-500">
                  Running on built-in rules — set{' '}
                  <code className="text-slate-400">GEMINI_API_KEY</code> in{' '}
                  <code className="text-slate-400">.env.local</code> for agent-written reasoning
                  and letters.
                </p>
              )}
            </section>

            {showLog && (
              <section className="mt-6 rounded-2xl border border-white/10 bg-[#05070a] p-5">
                <h2 className="text-sm font-semibold text-slate-300">Decision log</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Every call the agents made, and why. This is the audit trail.
                </p>
                <div className="mt-4 space-y-3">
                  {result.log.map((entry, i) => (
                    <div key={i} className="border-l-2 border-white/10 pl-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono text-slate-600">
                          {formatTime(entry.timestamp)}
                        </span>
                        <span
                          className={`font-medium ${AGENT_STYLE[entry.agent] ?? 'text-slate-400'}`}
                        >
                          {entry.agent}
                        </span>
                        <span className="text-slate-500">{entry.subject}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-slate-300">{entry.decision}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        {entry.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-6 space-y-3">
              <h2 className="text-sm font-semibold text-slate-400">
                Buyers, ranked by what they owe
              </h2>
              {result.buyers.map((b) => (
                <BuyerCard
                  key={b.buyer}
                  buyer={b}
                  onDraft={draftLetter}
                  drafting={drafting === b.buyer}
                />
              ))}
            </section>

            <p className="mt-8 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-600">
              Interest figures are estimates based on the MSMED Act and the bank rate you set
              above. Every calculation shows its working — please confirm with your CA before
              relying on it. DUE45 prepares documents for you to send from your own address; it
              is not a law firm or a collections agency.
            </p>
          </>
        )}
      </div>

      {openLetter && (
        <LetterPanel
          buyer={openLetter.buyer}
          letter={openLetter.letter}
          onClose={() => setOpenLetter(null)}
        />
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-0.5 text-lg font-semibold tabular-nums text-slate-200">{value}</div>
    </div>
  );
}

