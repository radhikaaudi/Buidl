'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { BuyerCard } from '@/components/BuyerCard';
import { LetterPanel } from '@/components/LetterPanel';
import { parseInvoiceCSV } from '@/lib/parse';
import { DEMO_SUPPLIER, seedInvoices } from '@/lib/seed';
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

  const fileRef = useRef<HTMLInputElement>(null);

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

  function loadDemo() {
    setWarnings([]);
    setSupplierName(DEMO_SUPPLIER);
    void analyse(seedInvoices());
  }

  async function onFile(file: File) {
    const text = await file.text();
    const parsed = parseInvoiceCSV(text);
    setWarnings(parsed.warnings);
    if (parsed.invoices.length === 0) {
      setError('No usable rows found. Check that the file has buyer, date and amount columns.');
      return;
    }
    void analyse(parsed.invoices);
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
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/" className="text-2xl font-bold tracking-tight">
              DUE<span className="text-amber-400">45</span>
            </Link>
            <p className="mt-1 text-sm text-zinc-400">
              Get paid what you are owed — including the interest the law already gives you.
            </p>
          </div>
          {result && (
            <button
              onClick={() => setShowLog((v) => !v)}
              className="rounded-lg border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 transition hover:bg-zinc-900"
            >
              {showLog ? 'Hide' : 'Show'} decision log ({result.log.length})
            </button>
          )}
        </header>

        {stage === 'idle' && !result && (
          <section className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8">
            <h2 className="text-lg font-semibold">Start with your overdue invoices</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Export an outstanding-receivables report from Tally, Zoho Books, QuickBooks or
              Excel and drop it in. We read the columns automatically — no template needed.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={loadDemo}
                className="rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
              >
                See it with sample data
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-200 transition hover:bg-zinc-800"
              >
                Upload a CSV
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onFile(f);
                }}
              />
            </div>

            <div className="mt-8 grid gap-4 border-t border-zinc-800 pt-6 sm:grid-cols-3">
              <Fact
                title="45 days"
                body="A registered MSME must be paid within 45 days. Past that, the clock starts."
              />
              <Fact
                title="3x bank rate"
                body="Compound interest with monthly rests is owed on every late rupee."
              />
              <Fact
                title="Section 43B(h)"
                body="Your buyer cannot claim the expense against tax until they actually pay you."
              />
            </div>
          </section>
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
          <div className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-10 text-center">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-amber-400" />
            <p className="mt-4 text-sm text-zinc-400">
              Calculating statutory interest and deciding how hard each buyer can be pushed…
            </p>
          </div>
        )}

        {result && stage === 'done' && (
          <>
            <section className="mt-8 rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-900/40 p-6 sm:p-8">
              <p className="text-sm text-zinc-400">Your buyers are holding</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
                  {inr(result.summary.totalOutstanding)}
                </span>
                <span className="text-lg font-medium tabular-nums text-amber-400">
                  + {inr(result.summary.totalInterest)} you are legally owed on top
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-5 sm:grid-cols-4">
                <Stat label="Total claim" value={inrShort(result.summary.totalClaim)} />
                <Stat label="Invoices" value={String(result.summary.invoiceCount)} />
                <Stat label="Buyers" value={String(result.summary.buyerCount)} />
                <Stat label="Worst overdue" value={`${result.summary.worstDaysOverdue}d`} />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-zinc-800 pt-5">
                <label className="flex items-center gap-2 text-xs text-zinc-500">
                  Your business name
                  <input
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-56 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-200 outline-none focus:border-zinc-600"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-zinc-500">
                  RBI bank rate %
                  <input
                    type="number"
                    step="0.25"
                    value={bankRate}
                    onChange={(e) => setBankRate(Number(e.target.value))}
                    className="w-20 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm tabular-nums text-zinc-200 outline-none focus:border-zinc-600"
                  />
                </label>
                <button
                  onClick={() => result && void analyse(result.buyers.flatMap((b) => b.invoices))}
                  className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-zinc-800"
                >
                  Recalculate
                </button>
              </div>

              {result.degraded && (
                <p className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-500">
                  Running on built-in rules — set{' '}
                  <code className="text-zinc-400">GEMINI_API_KEY</code> in{' '}
                  <code className="text-zinc-400">.env.local</code> for agent-written reasoning
                  and letters.
                </p>
              )}
            </section>

            {showLog && (
              <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <h2 className="text-sm font-semibold text-zinc-300">Decision log</h2>
                <p className="mt-1 text-xs text-zinc-600">
                  Every call the agents made, and why. This is the audit trail.
                </p>
                <div className="mt-4 space-y-3">
                  {result.log.map((entry, i) => (
                    <div key={i} className="border-l-2 border-zinc-800 pl-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono text-zinc-600">
                          {formatTime(entry.timestamp)}
                        </span>
                        <span
                          className={`font-medium ${AGENT_STYLE[entry.agent] ?? 'text-zinc-400'}`}
                        >
                          {entry.agent}
                        </span>
                        <span className="text-zinc-500">{entry.subject}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-zinc-300">{entry.decision}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
                        {entry.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-6 space-y-3">
              <h2 className="text-sm font-semibold text-zinc-400">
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

            <p className="mt-8 rounded-xl border border-zinc-900 bg-zinc-900/30 px-4 py-3 text-xs leading-relaxed text-zinc-600">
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
      <div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-0.5 text-lg font-semibold tabular-nums text-zinc-200">{value}</div>
    </div>
  );
}

function Fact({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <div className="text-sm font-semibold text-amber-400">{title}</div>
      <p className="mt-1 text-xs leading-relaxed text-zinc-500">{body}</p>
    </div>
  );
}
