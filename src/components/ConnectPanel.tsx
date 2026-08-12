'use client';

import { useCallback, useRef, useState } from 'react';
import { parseInvoiceCSV } from '@/lib/parse';
import { seedCSV, seedInvoices } from '@/lib/seed';
import type { Invoice } from '@/lib/types';

type Mode = 'upload' | 'paste';

interface Props {
  onInvoices: (invoices: Invoice[], warnings: string[]) => void;
  onError: (message: string) => void;
}

/**
 * The moment of maximum hesitation: someone is about to hand over their entire
 * receivables ledger to a service they found ten minutes ago. So this screen
 * does three jobs at once — make it trivially easy, make the risk visibly
 * small, and offer a zero-commitment way to see the output first.
 */
export function ConnectPanel({ onInvoices, onError }: Props) {
  const [mode, setMode] = useState<Mode>('upload');
  const [dragging, setDragging] = useState(false);
  const [pasted, setPasted] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);

  const ingest = useCallback(
    (text: string, source: string) => {
      setBusy(true);
      // Papa auto-detects the delimiter, so a straight copy-paste out of Excel
      // (tab-separated) lands here just as happily as a comma-separated file.
      const parsed = parseInvoiceCSV(text);
      setBusy(false);

      if (parsed.invoices.length === 0) {
        onError(
          `We couldn't find any usable rows in ${source}. We need at least a buyer name, an invoice date and an amount. Try the sample file below to see the shape we expect.`,
        );
        return;
      }
      onInvoices(parsed.invoices, parsed.warnings);
    },
    [onInvoices, onError],
  );

  const handleFile = useCallback(
    async (file: File) => {
      const name = file.name.toLowerCase();
      if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
        onError(
          'Excel workbooks aren’t supported yet. In Excel choose File → Save As → CSV, or just copy the rows and use the Paste tab.',
        );
        return;
      }
      if (file.size > 8_000_000) {
        onError('That file is over 8 MB. Please export just the outstanding invoices.');
        return;
      }
      ingest(await file.text(), file.name);
    },
    [ingest, onError],
  );

  /* Drag events fire for every child element, so depth-count rather than
     toggling on enter/leave — otherwise the highlight flickers constantly. */
  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) setDragging(false);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  function downloadSample() {
    const blob = new Blob([seedCSV()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'due45-sample-invoices.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="mt-10">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Connect your invoices
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-slate-400">
          Drop in your outstanding receivables and we&rsquo;ll show you what your buyers owe —
          including the statutory interest almost nobody claims.
        </p>
      </div>

      {/* Mode switch */}
      <div className="mx-auto mt-9 flex max-w-md rounded-xl border border-white/10 bg-white/[0.02] p-1">
        {(
          [
            ['upload', 'Upload a file'],
            ['paste', 'Paste from Excel'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              mode === key
                ? 'bg-white/[0.07] text-white shadow-sm'
                : 'text-muted hover:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-5 max-w-3xl">
        {mode === 'upload' ? (
          <div
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className={`rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 sm:p-14 ${
              dragging
                ? 'scale-[1.01] border-emerald-400 bg-emerald-500/[0.07]'
                : 'border-white/12 bg-white/[0.02] hover:border-white/20'
            }`}
          >
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-all ${
                dragging
                  ? 'scale-110 bg-emerald-500/15 text-emerald-300 ring-emerald-500/30'
                  : 'bg-white/[0.04] text-slate-400 ring-white/10'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
                className="h-6 w-6 stroke-current"
                strokeWidth="1.6"
              >
                <path
                  d="M12 16V4m0 0L8 8m4-4 4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className="mt-5 text-lg font-medium text-white">
              {dragging ? 'Drop it here' : 'Drag your CSV here'}
            </p>
            <p className="mt-2 text-sm text-muted">
              or{' '}
              <button
                onClick={() => fileRef.current?.click()}
                className="font-medium text-emerald-400 underline-offset-4 transition hover:text-emerald-300 hover:underline"
              >
                browse your files
              </button>
            </p>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
                e.target.value = ''; // allow re-picking the same file
              }}
            />

            <p className="mt-6 text-xs leading-relaxed text-muted">
              We read your column names automatically — there is no template to fill in.
              <br />
              Works with exports from Tally, Zoho Books, QuickBooks, Busy and Excel.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/12 bg-white/[0.02] p-5 sm:p-6">
            <label htmlFor="paste" className="text-sm font-medium text-slate-300">
              Copy the rows straight out of your spreadsheet and paste them here
            </label>
            <textarea
              id="paste"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              spellCheck={false}
              rows={9}
              placeholder={
                'Party Name\tInvoice No\tInvoice Date\tAmount\n' +
                'Bharat Auto Components Ltd\tSPW/1000\t13/01/2026\t284000\n' +
                'Sterling Engineering\tSPW/1007\t02/12/2025\t118000'
              }
              /* The placeholder carries the expected column format — it is the
                 only place that is shown. slate-700 rendered it at ~1.6:1,
                 which hid the instructions rather than softening them. */
              className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-[#05070a] p-4 font-mono text-[13px] leading-relaxed text-slate-200 transition placeholder:text-muted focus:border-emerald-500/40"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Include the header row. Tabs or commas both work.
              </p>
              <button
                onClick={() => ingest(pasted, 'what you pasted')}
                disabled={pasted.trim().length === 0 || busy}
                className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#05070a] transition-all hover:scale-[1.02] hover:bg-emerald-300 active:scale-100 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-600"
              >
                Analyse these rows
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Zero-commitment path */}
      <div className="mx-auto mt-5 max-w-3xl rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-medium text-white">Not ready to upload anything?</p>
            <p className="mt-1 text-sm text-slate-400">
              Run it on a real-looking supplier ledger first and see exactly what you get back.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={downloadSample}
              className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Download sample CSV
            </button>
            <button
              onClick={() => onInvoices(seedInvoices(), [])}
              className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#05070a] shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] hover:bg-emerald-300 active:scale-100"
            >
              Try sample data
            </button>
          </div>
        </div>
      </div>

      {/* Trust — stated exactly where the hesitation is */}
      <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
        {[
          ['Nothing is sent to anyone', 'We only ever draft. You review and send it yourself.'],
          ['No bank access, ever', 'Invoice amounts and dates only. We never ask for credentials.'],
          ['No card, no signup', 'Seeing what you are owed is free and always will be.'],
          ['Every figure shows its working', 'So your CA can check the arithmetic in five minutes.'],
        ].map(([title, body]) => (
          <div key={title} className="flex items-start gap-3 rounded-xl bg-white/[0.02] p-4">
            <svg
              viewBox="0 0 20 20"
              aria-hidden
              className="mt-0.5 h-[18px] w-[18px] shrink-0 fill-emerald-400"
            >
              <path d="M8.1 13.6 5 10.5l-1.1 1.1 4.2 4.2 8-8L15 6.7z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-slate-200">{title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Honest about what does not exist yet */}
      <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-muted">
        Direct sync with Tally and Zoho Books is on the way. For now, export your outstanding
        report and drop the file in — it takes about a minute.
      </p>
    </section>
  );
}
