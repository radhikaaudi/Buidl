/**
 * Invoice import.
 *
 * Small suppliers export from Tally, Zoho Books, QuickBooks or plain Excel, and
 * every one of them names the columns differently. Rather than force a template
 * on the user, we fuzzy-match headers. Getting this wrong on someone's first
 * upload loses the customer, so the matcher is deliberately generous.
 */

import Papa from 'papaparse';
import type { Invoice } from './types';

type Row = Record<string, string>;

const FIELD_ALIASES: Record<string, string[]> = {
  buyer: [
    'buyer', 'customer', 'client', 'party', 'partyname', 'customername',
    'buyername', 'company', 'accountname', 'ledger', 'ledgername', 'billto',
  ],
  invoiceNumber: [
    'invoiceno', 'invoicenumber', 'invoice', 'billno', 'billnumber', 'voucherno',
    'vouchernumber', 'docno', 'documentnumber', 'refno', 'reference', 'number',
  ],
  invoiceDate: [
    'invoicedate', 'date', 'billdate', 'voucherdate', 'issuedate', 'documentdate',
    'transactiondate',
  ],
  dueDate: ['duedate', 'due', 'paymentdue', 'maturitydate', 'creditdate'],
  amount: [
    'amount', 'invoiceamount', 'total', 'grandtotal', 'value', 'billamount',
    'debit', 'totalamount', 'netamount', 'gross',
  ],
  paidAmount: ['paid', 'paidamount', 'received', 'amountreceived', 'settled', 'credit'],
  notes: ['notes', 'remarks', 'narration', 'description', 'comment'],
};

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Map the file's real headers onto our field names.
 *
 * Two global passes, not one pass per field. Every field gets a shot at an
 * exact alias match before any field is allowed a loose substring match —
 * otherwise `invoiceNumber` claims a column called "Invoice Date" (it contains
 * "invoice") before `invoiceDate` ever gets to match it exactly.
 */
export function mapHeaders(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }));
  const claimed = new Set<string>();

  const claim = (field: string, raw: string) => {
    mapping[field] = raw;
    claimed.add(raw);
  };

  // Pass 1 — exact alias matches.
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    const hit = normalized.find((h) => !claimed.has(h.raw) && aliases.includes(h.norm));
    if (hit) claim(field, hit.raw);
  }

  // Pass 2 — substring matches for whatever is still unmapped.
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    if (mapping[field]) continue;
    const hit = normalized.find(
      (h) => !claimed.has(h.raw) && aliases.some((a) => a.length > 3 && h.norm.includes(a)),
    );
    if (hit) claim(field, hit.raw);
  }

  return mapping;
}

/** Indian exports use dd/mm/yyyy far more often than ISO. Handle both. */
export function parseFlexibleDate(value: string): string | null {
  if (!value) return null;
  const v = value.trim();

  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(v)) {
    const [y, m, d] = v.split('-').map(Number);
    return iso(y, m, d);
  }

  const dmy = v.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    let year = Number(dmy[3]);
    if (year < 100) year += year > 50 ? 1900 : 2000;
    // If the first field can't be a day, the file is mm/dd/yyyy.
    if (day > 12 && month <= 12) return iso(year, month, day);
    if (month > 12 && day <= 12) return iso(year, day, month);
    return iso(year, month, day);
  }

  const parsed = new Date(v);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  return null;
}

function iso(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Strip ₹, commas, spaces and stray currency codes. Handles "(1,200)" negatives. */
export function parseAmount(value: string): number {
  if (!value) return 0;
  const negative = /^\(.*\)$/.test(value.trim());
  const cleaned = value.replace(/[^0-9.-]/g, '');
  const n = Number.parseFloat(cleaned);
  if (Number.isNaN(n)) return 0;
  return negative ? -Math.abs(n) : n;
}

export interface ParseOutcome {
  invoices: Invoice[];
  skipped: number;
  /** Problems worth telling the user about, capped so we never spam the UI. */
  warnings: string[];
  mapping: Record<string, string>;
}

export function parseInvoiceCSV(csv: string): ParseOutcome {
  const result = Papa.parse<Row>(csv, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const rows = result.data ?? [];
  const headers = result.meta?.fields ?? [];
  const mapping = mapHeaders(headers);
  const warnings: string[] = [];

  for (const required of ['buyer', 'amount', 'invoiceDate'] as const) {
    if (!mapping[required]) {
      warnings.push(
        `Could not find a "${required}" column. Looked at: ${headers.join(', ') || '(none)'}`,
      );
    }
  }

  const invoices: Invoice[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const buyer = (row[mapping.buyer] ?? '').trim();
    const amount = parseAmount(row[mapping.amount] ?? '');
    const invoiceDate = parseFlexibleDate(row[mapping.invoiceDate] ?? '');

    if (!buyer || amount <= 0 || !invoiceDate) {
      skipped += 1;
      if (warnings.length < 6) {
        warnings.push(
          `Row ${index + 2} skipped — ${!buyer ? 'no buyer name' : amount <= 0 ? 'no positive amount' : 'unreadable date'}.`,
        );
      }
      return;
    }

    const dueDate = mapping.dueDate ? parseFlexibleDate(row[mapping.dueDate] ?? '') : null;
    const paidAmount = mapping.paidAmount ? parseAmount(row[mapping.paidAmount] ?? '') : 0;

    invoices.push({
      id: `inv-${index}-${Math.random().toString(36).slice(2, 8)}`,
      buyer,
      invoiceNumber: (row[mapping.invoiceNumber] ?? `#${index + 1}`).trim(),
      invoiceDate,
      dueDate: dueDate ?? undefined,
      amount,
      paidAmount: paidAmount > 0 ? paidAmount : undefined,
      notes: mapping.notes ? (row[mapping.notes] ?? '').trim() || undefined : undefined,
    });
  });

  return { invoices, skipped, warnings, mapping };
}
