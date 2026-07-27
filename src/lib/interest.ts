/**
 * MSMED Act statutory interest calculator.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * VERIFY BEFORE GOING LIVE. The product's central claim rests on these rules.
 * Read the primary sources (msme.gov.in, incometaxindia.gov.in) and confirm
 * with a CA. Treat the defaults below as placeholders, not legal fact.
 * ────────────────────────────────────────────────────────────────────────────
 *
 * What the Act provides (in outline):
 *  - A buyer must pay a registered MSME supplier by the "appointed day".
 *  - The appointed day is the agreed date, but may not exceed 45 days from
 *    acceptance/deemed acceptance of the goods or services.
 *  - Past the appointed day the buyer owes COMPOUND interest WITH MONTHLY
 *    RESTS at three times the RBI notified bank rate.
 *
 * We deliberately show every step of the derivation so the supplier's own CA
 * can check it. We surface an estimate, not a legal determination.
 */

import type { InterestResult, Invoice } from './types';

/**
 * Maximum permissible credit period where a WRITTEN AGREEMENT exists.
 * An agreed period longer than this is unenforceable for these purposes.
 */
export const STATUTORY_DAYS = 45;

/**
 * Credit period where there is NO written agreement.
 *
 * This catches most small suppliers: they work off a verbal understanding or a
 * bare PO with no stated terms, so their clock starts at day 15, not day 45.
 * Defaulting everyone to 45 understates what they are owed.
 */
export const STATUTORY_DAYS_NO_AGREEMENT = 15;

/** Statutory multiplier applied to the RBI bank rate. */
export const RATE_MULTIPLIER = 3;

/**
 * Placeholder RBI bank rate (annual, as a percentage).
 * MUST be set from the current RBI notification for the relevant period.
 * Exposed in the UI so the user can correct it.
 */
export const DEFAULT_BANK_RATE = 6.0;

const MS_PER_DAY = 86_400_000;

function parseDate(value: string): Date {
  // Anchor to UTC midday so DST and timezone offsets can never shift the day.
  const [y, m, d] = value.split('-').map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1, 12));
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return toISODate(new Date(parseDate(iso).getTime() + days * MS_PER_DAY));
}

export function daysBetween(fromISO: string, toISO: string): number {
  return Math.floor((parseDate(toISO).getTime() - parseDate(fromISO).getTime()) / MS_PER_DAY);
}

/**
 * The statutory appointed day.
 *
 *  - No written agreement (no agreed due date on record) → 15 days.
 *  - Written agreement → the agreed date, capped at 45 days. An agreed date
 *    beyond the cap is unenforceable for this purpose, so the cap wins.
 */
export function appointedDay(invoice: Invoice): string {
  if (!invoice.dueDate) {
    return addDays(invoice.invoiceDate, STATUTORY_DAYS_NO_AGREEMENT);
  }
  const cap = addDays(invoice.invoiceDate, STATUTORY_DAYS);
  return invoice.dueDate < cap ? invoice.dueDate : cap;
}

export function outstandingOf(invoice: Invoice): number {
  return Math.max(0, invoice.amount - (invoice.paidAmount ?? 0));
}

export function daysOverdue(invoice: Invoice, asOf: string): number {
  return Math.max(0, daysBetween(appointedDay(invoice), asOf));
}

/**
 * Compound interest with monthly rests.
 *
 * Whole elapsed months compound; any remaining part-month accrues pro-rata at
 * the monthly rate rather than compounding. That is the conservative reading —
 * it never overstates what the supplier is owed.
 */
export function computeInterest(
  principal: number,
  overdueDays: number,
  bankRate: number = DEFAULT_BANK_RATE,
): InterestResult {
  const annualRate = bankRate * RATE_MULTIPLIER;
  const monthlyRate = annualRate / 100 / 12;
  const monthsCompounded = Math.floor(overdueDays / 30);
  const residualDays = overdueDays % 30;

  const workings: string[] = [];

  if (principal <= 0 || overdueDays <= 0) {
    return {
      principal: Math.max(0, principal),
      annualRate,
      bankRate,
      monthsCompounded: 0,
      residualDays: 0,
      interest: 0,
      workings: ['Not overdue past the appointed day — no statutory interest accrues.'],
    };
  }

  workings.push(
    `RBI bank rate taken as ${bankRate}% p.a.; statute applies ${RATE_MULTIPLIER}x → ${annualRate}% p.a.`,
  );
  workings.push(
    `Monthly rate = ${annualRate}% ÷ 12 = ${(monthlyRate * 100).toFixed(4)}% per month.`,
  );
  workings.push(
    `Overdue ${overdueDays} days past the appointed day = ${monthsCompounded} whole month(s) + ${residualDays} day(s).`,
  );

  const compounded = principal * Math.pow(1 + monthlyRate, monthsCompounded);
  const compoundInterest = compounded - principal;

  workings.push(
    `Compounding with monthly rests: ${fmt(principal)} x (1 + ${monthlyRate.toFixed(6)})^${monthsCompounded} = ${fmt(compounded)}.`,
  );

  const residualInterest = compounded * monthlyRate * (residualDays / 30);
  if (residualDays > 0) {
    workings.push(
      `Part-month accrues pro-rata (not compounded): ${fmt(compounded)} x ${monthlyRate.toFixed(6)} x ${residualDays}/30 = ${fmt(residualInterest)}.`,
    );
  }

  const interest = round2(compoundInterest + residualInterest);
  workings.push(`Statutory interest ≈ ${fmt(interest)}. Estimate only — confirm with your CA.`);

  return {
    principal: round2(principal),
    annualRate,
    bankRate,
    monthsCompounded,
    residualDays,
    interest,
    workings,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function fmt(n: number): string {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

/**
 * Section 43B(h) exposure.
 *
 * Where a buyer has not actually paid the supplier within the permitted period,
 * the expense is allowed as a deduction only in the year of ACTUAL payment —
 * so the unpaid amount effectively lands in the buyer's taxable income for the
 * current year.
 *
 * ⚠️ ELIGIBILITY: Section 43B(h) and the Section 15/16 protections cover MICRO
 * and SMALL enterprises. A MEDIUM enterprise does not get this lever, and the
 * letters must not claim it does. See `SUPPLIER_CLASSES`.
 *
 * This is what the Writer agent leans on: it gives the buyer's own finance team
 * a self-interested reason to release payment, with no threat involved.
 */
export function taxExposure(outstanding: number, corporateTaxRate = 25): number {
  return round2(outstanding * (corporateTaxRate / 100));
}

/**
 * Udyam classification of the supplier. Only micro and small enterprises get
 * the delayed-payment remedies — this is an eligibility gate, not a detail.
 */
export type SupplierClass = 'micro' | 'small' | 'medium' | 'unregistered';

export const SUPPLIER_CLASSES: Record<SupplierClass, { label: string; covered: boolean; note: string }> = {
  micro: {
    label: 'Micro enterprise',
    covered: true,
    note: 'Covered by the MSMED delayed-payment provisions and Section 43B(h).',
  },
  small: {
    label: 'Small enterprise',
    covered: true,
    note: 'Covered by the MSMED delayed-payment provisions and Section 43B(h).',
  },
  medium: {
    label: 'Medium enterprise',
    covered: false,
    note: 'Medium enterprises are NOT covered by the delayed-payment interest provisions or Section 43B(h). Chase the principal, but do not claim statutory interest or the tax lever.',
  },
  unregistered: {
    label: 'Not Udyam-registered',
    covered: false,
    note: 'Without Udyam registration these remedies are unavailable. Registering is free at udyamregistration.gov.in and takes minutes.',
  },
};

export function isCovered(supplierClass: SupplierClass): boolean {
  return SUPPLIER_CLASSES[supplierClass].covered;
}
