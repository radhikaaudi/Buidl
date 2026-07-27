/**
 * Demo dataset — a plausible small Pune auto-components supplier.
 *
 * Dates are generated relative to today so the demo never goes stale, and the
 * mix is chosen to exercise every posture the Risk Judge can return:
 *
 *   - one dominant buyer (~60% of receivables) badly overdue → the interesting
 *     call, where the right answer is care rather than force
 *   - a mid-size buyer long overdue with no history → formal territory
 *   - a habitual-but-reliable late payer → leave alone
 *   - several ordinary cases in between
 */

import type { Invoice } from './types';
import { addDays, toISODate } from './interest';

interface SeedSpec {
  buyer: string;
  invoiceDate: number; // days ago
  amount: number;
  paidAmount?: number;
  agreedDays?: number;
  notes?: string;
}

const SPECS: SeedSpec[] = [
  // Bharat Auto Components — the dominant buyer. Badly overdue, but losing them
  // would end the business. This is the decision the product exists to make.
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 195, amount: 284000, notes: 'PO/BAC/2261' },
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 181, amount: 196500 },
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 166, amount: 312000 },
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 152, amount: 148000 },
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 139, amount: 227500 },
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 121, amount: 174000 },
  { buyer: 'Bharat Auto Components Ltd', invoiceDate: 104, amount: 132000, paidAmount: 50000 },

  // Long overdue, unresponsive, small share. Escalation is proportionate here.
  { buyer: 'Sterling Engineering Pvt Ltd', invoiceDate: 238, amount: 118000 },
  { buyer: 'Sterling Engineering Pvt Ltd', invoiceDate: 214, amount: 96000 },
  { buyer: 'Sterling Engineering Pvt Ltd', invoiceDate: 190, amount: 74500 },

  { buyer: 'Nova Electricals', invoiceDate: 118, amount: 62000 },
  { buyer: 'Nova Electricals', invoiceDate: 96, amount: 54500 },
  { buyer: 'Nova Electricals', invoiceDate: 74, amount: 47000 },

  // Always slow, always pays. Chasing this one is a mistake.
  { buyer: 'Kesari Industries', invoiceDate: 71, amount: 68000, paidAmount: 68000 },
  { buyer: 'Kesari Industries', invoiceDate: 62, amount: 54000, paidAmount: 30000 },
  { buyer: 'Kesari Industries', invoiceDate: 48, amount: 46000 },
  { buyer: 'Kesari Industries', invoiceDate: 34, amount: 39500 },

  { buyer: 'Deccan Fabricators', invoiceDate: 148, amount: 44000 },
  { buyer: 'Deccan Fabricators', invoiceDate: 127, amount: 28500 },
  { buyer: 'Deccan Fabricators', invoiceDate: 109, amount: 19000 },

  { buyer: 'Orion Tools & Dies', invoiceDate: 68, amount: 31000 },
  { buyer: 'Orion Tools & Dies', invoiceDate: 54, amount: 24500 },

  { buyer: 'Pinnacle Motors', invoiceDate: 232, amount: 21500 },
  { buyer: 'Pinnacle Motors', invoiceDate: 205, amount: 17000 },

  { buyer: 'Vertex Plastics', invoiceDate: 98, amount: 16500 },
  { buyer: 'Vertex Plastics', invoiceDate: 83, amount: 13000, agreedDays: 30 },

  { buyer: 'Sunrise Packaging', invoiceDate: 57, amount: 12500 },
  { buyer: 'Sunrise Packaging', invoiceDate: 44, amount: 9500 },
];

export const DEMO_SUPPLIER = 'Ramesh Kulkarni, Shreeji Precision Works';

export function seedInvoices(): Invoice[] {
  const now = toISODate(new Date());

  return SPECS.map((spec, i) => {
    const invoiceDate = addDays(now, -spec.invoiceDate);
    return {
      id: `seed-${i + 1}`,
      buyer: spec.buyer,
      invoiceNumber: `SPW/${String(1000 + i * 7).padStart(4, '0')}`,
      invoiceDate,
      dueDate: spec.agreedDays ? addDays(invoiceDate, spec.agreedDays) : undefined,
      amount: spec.amount,
      paidAmount: spec.paidAmount,
      notes: spec.notes,
    };
  });
}

/** The same dataset as a CSV, for testing the import path end to end. */
export function seedCSV(): string {
  const rows = seedInvoices().map((i) =>
    [
      i.buyer,
      i.invoiceNumber,
      i.invoiceDate,
      i.dueDate ?? '',
      i.amount,
      i.paidAmount ?? '',
      i.notes ?? '',
    ].join(','),
  );
  return ['Party Name,Invoice No,Invoice Date,Due Date,Amount,Paid,Remarks', ...rows].join('\n');
}
