/**
 * DUE45 — core domain types.
 *
 * The product chases overdue B2B invoices and computes the statutory interest
 * an MSME supplier is entitled to under the MSMED Act, then uses the buyer's
 * Section 43B(h) tax exposure as (non-adversarial) leverage.
 */

/** How hard we can safely push a given buyer. Decided by the Risk Judge agent. */
export type Posture =
  | 'leave_alone' // Pays late by habit but always pays. Chasing costs goodwill, gains nothing.
  | 'gentle' // A friendly nudge is enough.
  | 'tax_angle' // Stalling. Send the 43B(h) letter to their finance team.
  | 'formal' // Ignored repeated contact. Formal demand / Samadhaan territory.
  | 'never_contact'; // Client has explicitly ring-fenced this buyer.

export const POSTURE_ORDER: Posture[] = [
  'never_contact',
  'leave_alone',
  'gentle',
  'tax_angle',
  'formal',
];

export const POSTURE_LABEL: Record<Posture, string> = {
  leave_alone: 'Leave alone',
  gentle: 'Gentle nudge',
  tax_angle: 'Tax angle (43B(h))',
  formal: 'Formal notice',
  never_contact: 'Never contact',
};

export interface Invoice {
  id: string;
  buyer: string;
  invoiceNumber: string;
  /** Invoice / acceptance date (ISO yyyy-mm-dd). Statutory clock starts here. */
  invoiceDate: string;
  /** Agreed due date if the PO stated one. Capped at 45 days by the Act. */
  dueDate?: string;
  amount: number;
  /** Amount already received against this invoice. */
  paidAmount?: number;
  notes?: string;
}

/** An invoice with all derived statutory figures attached. */
export interface AssessedInvoice extends Invoice {
  outstanding: number;
  /** The statutory "appointed day" — payment was legally due by this date. */
  appointedDay: string;
  daysOverdue: number;
  interest: InterestResult;
  /** outstanding + statutory interest */
  totalClaim: number;
}

/** Interest computation that shows its working, so a CA can verify it. */
export interface InterestResult {
  principal: number;
  /** Annual rate actually applied = 3 x RBI bank rate. */
  annualRate: number;
  bankRate: number;
  monthsCompounded: number;
  residualDays: number;
  interest: number;
  /** Human-readable derivation, surfaced in the UI verbatim. */
  workings: string[];
}

export interface BuyerAssessment {
  buyer: string;
  invoices: AssessedInvoice[];
  totalOutstanding: number;
  totalInterest: number;
  totalClaim: number;
  oldestDaysOverdue: number;
  /** Share of the supplier's total receivables owed by this buyer (0-1). */
  concentration: number;
  posture: Posture;
  /** Plain-English reasoning from the Risk Judge. Shown to the user. */
  reasoning: string;
  /** 0-1. Below the confidence gate we ask a human rather than acting. */
  confidence: number;
  recommendedAction: string;
}

export interface PortfolioSummary {
  totalOutstanding: number;
  totalInterest: number;
  totalClaim: number;
  invoiceCount: number;
  buyerCount: number;
  worstDaysOverdue: number;
}

export interface DecisionLogEntry {
  timestamp: string;
  agent: 'Analyst' | 'RiskJudge' | 'Writer' | 'Calculator' | 'System';
  subject: string;
  decision: string;
  reasoning: string;
}

export interface AnalysisResult {
  summary: PortfolioSummary;
  buyers: BuyerAssessment[];
  log: DecisionLogEntry[];
  /** True when Gemini was unavailable and deterministic fallbacks were used. */
  degraded: boolean;
}

export interface LetterRequest {
  buyer: string;
  supplierName: string;
  posture: Posture;
}

export interface GeneratedLetter {
  subject: string;
  body: string;
  channel: string;
  /** Why the Writer chose this argument and tone. */
  rationale: string;
}
