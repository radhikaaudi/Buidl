/**
 * Deterministic assessment pipeline.
 *
 * This runs with no network and no API key. Gemini refines the output on top
 * (see agents.ts), but the numbers, the grouping and a defensible default
 * posture are all computed here — so a rate limit or a dead key can never take
 * the product down mid-demo.
 */

import {
  appointedDay,
  computeInterest,
  daysOverdue,
  DEFAULT_BANK_RATE,
  outstandingOf,
  toISODate,
} from './interest';
import type {
  AssessedInvoice,
  BuyerAssessment,
  Invoice,
  PortfolioSummary,
  Posture,
} from './types';

export function today(): string {
  return toISODate(new Date());
}

export function assessInvoice(
  invoice: Invoice,
  asOf: string,
  bankRate = DEFAULT_BANK_RATE,
): AssessedInvoice {
  const outstanding = outstandingOf(invoice);
  const overdue = daysOverdue(invoice, asOf);
  const interest = computeInterest(outstanding, overdue, bankRate);

  return {
    ...invoice,
    outstanding,
    appointedDay: appointedDay(invoice),
    daysOverdue: overdue,
    interest,
    totalClaim: Math.round((outstanding + interest.interest) * 100) / 100,
  };
}

/**
 * Default posture, before Gemini weighs in.
 *
 * The ordering here encodes the product's core opinion: relationship damage is
 * a worse outcome than slow payment. A buyer who is merely habitually late gets
 * left alone regardless of how much they owe, because chasing them costs the
 * supplier goodwill and gains nothing.
 */
export function defaultPosture(
  oldestDaysOverdue: number,
  concentration: number,
  paysEventually: boolean,
): Posture {
  if (oldestDaysOverdue <= 0) return 'leave_alone';
  if (paysEventually && oldestDaysOverdue < 45) return 'leave_alone';

  // A buyer who is most of the supplier's revenue is handled with care no
  // matter how badly they are behaving.
  if (concentration >= 0.4) {
    if (oldestDaysOverdue > 120) return 'tax_angle';
    return 'gentle';
  }

  if (oldestDaysOverdue > 150) return 'formal';
  if (oldestDaysOverdue > 60) return 'tax_angle';
  return 'gentle';
}

export interface AssessOptions {
  asOf?: string;
  bankRate?: number;
  /** Buyers the supplier has explicitly ring-fenced. Always respected. */
  neverContact?: string[];
}

export function assessPortfolio(invoices: Invoice[], options: AssessOptions = {}) {
  const asOf = options.asOf ?? today();
  const bankRate = options.bankRate ?? DEFAULT_BANK_RATE;
  const neverContact = new Set((options.neverContact ?? []).map((b) => b.toLowerCase()));

  const assessed = invoices
    .map((inv) => assessInvoice(inv, asOf, bankRate))
    .filter((inv) => inv.outstanding > 0);

  const grandOutstanding = assessed.reduce((sum, i) => sum + i.outstanding, 0);

  const byBuyer = new Map<string, AssessedInvoice[]>();
  for (const inv of assessed) {
    const list = byBuyer.get(inv.buyer) ?? [];
    list.push(inv);
    byBuyer.set(inv.buyer, list);
  }

  const buyers: BuyerAssessment[] = [];

  for (const [buyer, list] of byBuyer) {
    const totalOutstanding = list.reduce((s, i) => s + i.outstanding, 0);
    const totalInterest = round2(list.reduce((s, i) => s + i.interest.interest, 0));
    const oldestDaysOverdue = Math.max(...list.map((i) => i.daysOverdue));
    const concentration = grandOutstanding > 0 ? totalOutstanding / grandOutstanding : 0;

    // Treated as a reliable-but-slow payer if they have settled invoices before
    // and nothing has gone truly stale.
    const paysEventually =
      list.some((i) => (i.paidAmount ?? 0) > 0) && oldestDaysOverdue < 90;

    const posture: Posture = neverContact.has(buyer.toLowerCase())
      ? 'never_contact'
      : defaultPosture(oldestDaysOverdue, concentration, paysEventually);

    buyers.push({
      buyer,
      invoices: list.sort((a, b) => b.daysOverdue - a.daysOverdue),
      totalOutstanding: round2(totalOutstanding),
      totalInterest,
      totalClaim: round2(totalOutstanding + totalInterest),
      oldestDaysOverdue,
      concentration,
      posture,
      reasoning: describeDefault(posture, oldestDaysOverdue, concentration, paysEventually),
      confidence: 0.5, // Deterministic baseline; Gemini raises or lowers this.
      recommendedAction: defaultAction(posture),
    });
  }

  buyers.sort((a, b) => b.totalClaim - a.totalClaim);

  const summary: PortfolioSummary = {
    totalOutstanding: round2(grandOutstanding),
    totalInterest: round2(assessed.reduce((s, i) => s + i.interest.interest, 0)),
    totalClaim: round2(assessed.reduce((s, i) => s + i.totalClaim, 0)),
    invoiceCount: assessed.length,
    buyerCount: byBuyer.size,
    worstDaysOverdue: assessed.length ? Math.max(...assessed.map((i) => i.daysOverdue)) : 0,
  };

  return { summary, buyers, asOf, bankRate };
}

function describeDefault(
  posture: Posture,
  days: number,
  concentration: number,
  paysEventually: boolean,
): string {
  const share = `${Math.round(concentration * 100)}% of your receivables`;
  switch (posture) {
    case 'never_contact':
      return 'You marked this buyer as off-limits. No contact will be made.';
    case 'leave_alone':
      return paysEventually
        ? `Settles invoices eventually and nothing is badly stale (worst ${days} days). Chasing costs goodwill and gains little.`
        : 'Nothing is past the appointed day yet.';
    case 'gentle':
      return concentration >= 0.4
        ? `This buyer is ${share} — too important to push hard. A friendly reminder only.`
        : `Overdue by ${days} days. A polite nudge should be enough at this stage.`;
    case 'tax_angle':
      return `Overdue ${days} days and ${share}. Their finance team has a tax reason to release this — lead with 43B(h), not pressure.`;
    case 'formal':
      return `Overdue ${days} days with no resolution. Escalation is now proportionate.`;
  }
}

function defaultAction(posture: Posture): string {
  switch (posture) {
    case 'never_contact':
      return 'No action.';
    case 'leave_alone':
      return 'Monitor only. Revisit if it passes 90 days.';
    case 'gentle':
      return 'Send a friendly reminder to your usual contact.';
    case 'tax_angle':
      return "Send the 43B(h) letter to the buyer's finance/accounts team.";
    case 'formal':
      return 'Send a formal demand. Prepare an MSME Samadhaan filing.';
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
