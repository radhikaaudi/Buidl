/**
 * The agent layer. Server-side only — never import this from a client component.
 *
 * Two agents make the decisions that matter:
 *
 *   Risk Judge — decides how hard each buyer can safely be pushed. This is the
 *                consequential call: push a buyer who is 60% of the supplier's
 *                revenue and the supplier can lose their business. Getting it
 *                right is the product.
 *
 *   Writer     — decides which argument to make and in what register, then
 *                drafts it in the supplier's voice.
 *
 * Both degrade to the deterministic output from assess.ts if Gemini is
 * unavailable, so the app never dies mid-demo.
 */

import { GoogleGenAI, Type } from '@google/genai';
import type {
  BuyerAssessment,
  DecisionLogEntry,
  GeneratedLetter,
  Posture,
} from './types';
import { POSTURE_ORDER } from './types';
import { taxExposure } from './interest';

/**
 * `gemini-flash-latest` is an alias that tracks the current Flash model, so it
 * cannot rot the way a pinned version can — we lost an afternoon to
 * `gemini-2.5-flash` being closed to new users without notice.
 *
 * FALLBACK_MODEL covers the case where even the alias fails. A model 404 must
 * never be what kills a live demo.
 */
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-flash-latest';
const FALLBACK_MODEL = 'gemini-3.6-flash';

function client(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

function isModelUnavailable(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /404|NOT_FOUND|no longer available|not found/i.test(message);
}

interface GenerateArgs {
  contents: string;
  systemInstruction: string;
  responseSchema: unknown;
  temperature: number;
}

/** One generateContent call, retried once on the fallback model if the primary is gone. */
async function generate(ai: GoogleGenAI, args: GenerateArgs): Promise<string> {
  const call = (model: string) =>
    ai.models.generateContent({
      model,
      contents: args.contents,
      config: {
        systemInstruction: args.systemInstruction,
        responseMimeType: 'application/json',
        // The SDK's schema type is stricter than the shape we build here.
        responseSchema: args.responseSchema as never,
        temperature: args.temperature,
      },
    });

  try {
    return (await call(MODEL)).text ?? '';
  } catch (error) {
    if (MODEL === FALLBACK_MODEL || !isModelUnavailable(error)) throw error;
    console.warn(`[due45] ${MODEL} unavailable, retrying on ${FALLBACK_MODEL}`);
    return (await call(FALLBACK_MODEL)).text ?? '';
  }
}

function logEntry(
  agent: DecisionLogEntry['agent'],
  subject: string,
  decision: string,
  reasoning: string,
): DecisionLogEntry {
  return { timestamp: new Date().toISOString(), agent, subject, decision, reasoning };
}

const RISK_JUDGE_SYSTEM = `You are the Risk Judge inside DUE45, a tool that helps small Indian suppliers (MSMEs) collect overdue payments from larger business buyers.

Your single job: decide how hard the supplier can safely push each buyer.

The governing principle, which overrides everything else: GETTING PAID BUT LOSING THE CLIENT IS A FAILURE. Many of these suppliers depend on one or two buyers for most of their revenue. A supplier who recovers ₹5 lakh and loses a buyer worth ₹50 lakh a year has been harmed by us, not helped.

Available postures, softest to hardest:
- leave_alone: pays late by habit but reliably pays. Chasing costs goodwill and gains nothing.
- gentle: a friendly reminder to the usual contact.
- tax_angle: send a factual letter to the buyer's FINANCE team noting Section 43B(h) — an unpaid MSME invoice is disallowed as a tax deduction for them. This is leverage, not a threat: it gives their accountant a self-interested reason to release payment. Non-adversarial and usually the most effective option.
- formal: a formal demand, and preparing an MSME Samadhaan filing. Only where the relationship is already effectively lost or the buyer is unresponsive after repeated contact.

Rules you must follow:
- Concentration is the dominant factor. A buyer representing 40%+ of receivables almost never warrants 'formal', however overdue they are.
- Prefer 'tax_angle' over 'formal' whenever there is any relationship worth protecting. It works better and costs nothing.
- Set confidence below 0.6 when the data is thin or the call is genuinely close. Low confidence routes the decision to a human instead of acting automatically.
- reasoning must be one or two plain sentences addressed to the supplier, in second person ("This buyer is 62% of your receivables..."). No legalese, no jargon.`;

const riskSchema = {
  type: Type.OBJECT,
  properties: {
    decisions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          buyer: { type: Type.STRING },
          posture: { type: Type.STRING, enum: POSTURE_ORDER as unknown as string[] },
          reasoning: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          recommendedAction: { type: Type.STRING },
        },
        required: ['buyer', 'posture', 'reasoning', 'confidence', 'recommendedAction'],
      },
    },
  },
  required: ['decisions'],
};

interface RiskDecision {
  buyer: string;
  posture: string;
  reasoning: string;
  confidence: number;
  recommendedAction: string;
}

/**
 * Refines the deterministic postures using Gemini. Returns the buyers
 * unchanged (and degraded=true) if the model is unavailable.
 */
export async function runRiskJudge(
  buyers: BuyerAssessment[],
): Promise<{ buyers: BuyerAssessment[]; log: DecisionLogEntry[]; degraded: boolean }> {
  const log: DecisionLogEntry[] = [];
  const ai = client();

  if (!ai || buyers.length === 0) {
    log.push(
      logEntry(
        'System',
        'Risk Judge',
        'Used deterministic rules',
        ai
          ? 'No buyers to assess.'
          : 'GEMINI_API_KEY not set — fell back to built-in posture rules so the run could complete.',
      ),
    );
    return { buyers, log, degraded: true };
  }

  // Never send buyers the supplier has ring-fenced to the model at all.
  const contactable = buyers.filter((b) => b.posture !== 'never_contact');
  if (contactable.length === 0) return { buyers, log, degraded: false };

  const payload = contactable.map((b) => ({
    buyer: b.buyer,
    outstanding: Math.round(b.totalOutstanding),
    statutoryInterest: Math.round(b.totalInterest),
    oldestDaysOverdue: b.oldestDaysOverdue,
    invoiceCount: b.invoices.length,
    shareOfReceivables: `${Math.round(b.concentration * 100)}%`,
    buyerTaxExposure: Math.round(taxExposure(b.totalOutstanding)),
    anyPartialPayments: b.invoices.some((i) => (i.paidAmount ?? 0) > 0),
  }));

  try {
    const text = await generate(ai, {
      contents: `Decide the posture for each buyer. All amounts are in INR.\n\n${JSON.stringify(payload, null, 2)}`,
      systemInstruction: RISK_JUDGE_SYSTEM,
      responseSchema: riskSchema,
      temperature: 0.2,
    });

    const parsed = JSON.parse(text || '{}') as { decisions?: RiskDecision[] };
    const decisions = new Map(
      (parsed.decisions ?? []).map((d) => [d.buyer.toLowerCase().trim(), d]),
    );

    const updated = buyers.map((b) => {
      if (b.posture === 'never_contact') return b;
      const d = decisions.get(b.buyer.toLowerCase().trim());
      if (!d || !POSTURE_ORDER.includes(d.posture as Posture)) return b;

      const posture = d.posture as Posture;
      // The model may not invent a never_contact instruction.
      if (posture === 'never_contact') return b;

      if (posture !== b.posture) {
        log.push(
          logEntry(
            'RiskJudge',
            b.buyer,
            `Posture ${b.posture} → ${posture}`,
            d.reasoning,
          ),
        );
      } else {
        log.push(logEntry('RiskJudge', b.buyer, `Confirmed ${posture}`, d.reasoning));
      }

      const confidence = clamp01(d.confidence);
      if (confidence < 0.6) {
        log.push(
          logEntry(
            'RiskJudge',
            b.buyer,
            'Flagged for human review',
            `Confidence ${confidence.toFixed(2)} is below the 0.60 gate — a person should confirm before anything is sent.`,
          ),
        );
      }

      return {
        ...b,
        posture,
        reasoning: d.reasoning || b.reasoning,
        confidence,
        recommendedAction: d.recommendedAction || b.recommendedAction,
      };
    });

    return { buyers: updated, log, degraded: false };
  } catch (error) {
    log.push(
      logEntry(
        'System',
        'Risk Judge',
        'Fell back to deterministic rules',
        `Gemini call failed: ${error instanceof Error ? error.message : String(error)}`,
      ),
    );
    return { buyers, log, degraded: true };
  }
}

const WRITER_SYSTEM = `You draft payment-chasing emails for small Indian suppliers (MSMEs) writing to larger business buyers who owe them money.

Write as the supplier, in first person. The email is sent from the supplier's own address — you are never a third party, a lawyer, or a collections agency, and you must never imply otherwise.

Tone by posture:
- gentle: warm, brief, assumes an oversight. No mention of law or interest.
- tax_angle: factual and helpful, addressed to the finance/accounts team. Explain plainly that under Section 43B(h) of the Income Tax Act an unpaid MSME invoice cannot be claimed as a deduction, so clearing it before year end is in their interest too. Frame it as flagging something useful to them, NOT as a threat. Mention statutory interest under the MSMED Act once, neutrally, as a fact rather than a demand.
- formal: businesslike and firm. Reference the MSMED Act 45-day requirement, the interest accruing, and that MSME Samadhaan is available. Still courteous — never threatening, insulting, or emotional.

Formatting — this is an email a busy finance clerk has to scan, not an essay:
- Separate every paragraph with a blank line (\\n\\n). Never return one unbroken block of text.
- Open with a salutation line, then 2-4 short paragraphs, then a sign-off on its own line.
- Two or three sentences per paragraph at most.

Hard rules:
- Never fabricate figures. Use only the numbers given to you.
- Never threaten legal action beyond factually noting that a remedy exists.
- Keep it under 200 words. Finance teams do not read long emails.
- Present amounts in Indian format (₹1,84,000).
- Describe interest as an estimate, not a settled amount.
- No placeholder text like [Your Name] beyond the signature line.`;

const letterSchema = {
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING },
    body: { type: Type.STRING },
    rationale: { type: Type.STRING },
  },
  required: ['subject', 'body', 'rationale'],
};

export async function runWriter(
  buyer: BuyerAssessment,
  supplierName: string,
): Promise<{ letter: GeneratedLetter; log: DecisionLogEntry[]; degraded: boolean }> {
  const log: DecisionLogEntry[] = [];
  const ai = client();

  const channel =
    buyer.posture === 'tax_angle'
      ? 'Email — buyer’s finance / accounts payable team'
      : buyer.posture === 'formal'
        ? 'Email + registered post'
        : 'Email — your usual contact';

  if (!ai || buyer.posture === 'never_contact' || buyer.posture === 'leave_alone') {
    const letter = fallbackLetter(buyer, supplierName, channel);
    log.push(
      logEntry(
        'Writer',
        buyer.buyer,
        buyer.posture === 'never_contact' || buyer.posture === 'leave_alone'
          ? 'No letter drafted'
          : 'Used template',
        buyer.posture === 'never_contact'
          ? 'Buyer is ring-fenced by the supplier.'
          : buyer.posture === 'leave_alone'
            ? 'Posture is leave_alone — contacting this buyer would cost goodwill for no gain.'
            : 'GEMINI_API_KEY not set — used a built-in template.',
      ),
    );
    return { letter, log, degraded: !ai };
  }

  const oldest = buyer.invoices[0];
  const facts = {
    buyer: buyer.buyer,
    supplier: supplierName,
    posture: buyer.posture,
    totalOutstanding: Math.round(buyer.totalOutstanding),
    estimatedStatutoryInterest: Math.round(buyer.totalInterest),
    buyerTaxDeductionAtRisk: Math.round(taxExposure(buyer.totalOutstanding)),
    invoiceCount: buyer.invoices.length,
    oldestInvoiceNumber: oldest?.invoiceNumber,
    oldestInvoiceDate: oldest?.invoiceDate,
    oldestAppointedDay: oldest?.appointedDay,
    oldestDaysOverdue: buyer.oldestDaysOverdue,
  };

  try {
    const text = await generate(ai, {
      contents: `Draft the email. Facts (INR):\n\n${JSON.stringify(facts, null, 2)}`,
      systemInstruction: WRITER_SYSTEM,
      responseSchema: letterSchema,
      temperature: 0.4,
    });

    const parsed = JSON.parse(text || '{}') as Partial<GeneratedLetter>;
    if (!parsed.subject || !parsed.body) throw new Error('Model returned an incomplete letter.');

    log.push(
      logEntry(
        'Writer',
        buyer.buyer,
        `Drafted a "${buyer.posture}" letter`,
        parsed.rationale ?? 'Matched tone and argument to the posture set by the Risk Judge.',
      ),
    );

    return {
      letter: {
        subject: parsed.subject,
        body: parsed.body,
        channel,
        rationale: parsed.rationale ?? '',
      },
      log,
      degraded: false,
    };
  } catch (error) {
    log.push(
      logEntry(
        'Writer',
        buyer.buyer,
        'Fell back to a template',
        `Gemini call failed: ${error instanceof Error ? error.message : String(error)}`,
      ),
    );
    return { letter: fallbackLetter(buyer, supplierName, channel), log, degraded: true };
  }
}

function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0.5;
  return Math.min(1, Math.max(0, n));
}

/** Deterministic templates. Plain, safe, and always available. */
function fallbackLetter(
  buyer: BuyerAssessment,
  supplierName: string,
  channel: string,
): GeneratedLetter {
  if (buyer.posture === 'never_contact' || buyer.posture === 'leave_alone') {
    return {
      subject: '',
      body: '',
      channel: 'No contact',
      rationale: 'No letter is appropriate for this buyer.',
    };
  }

  const amount = inr(buyer.totalOutstanding);
  const interest = inr(buyer.totalInterest);

  if (buyer.posture === 'gentle') {
    return {
      subject: `Pending payment — ${amount}`,
      body: `Hello,\n\nHope you are well. I wanted to check on ${buyer.invoices.length} invoice(s) totalling ${amount} that are still showing as outstanding on our books, the oldest by ${buyer.oldestDaysOverdue} days.\n\nIf there is anything you need from our side to process these, please let me know and I will send it across the same day.\n\nThank you,\n${supplierName}`,
      channel,
      rationale: 'Template: friendly reminder, no mention of law or interest.',
    };
  }

  if (buyer.posture === 'tax_angle') {
    return {
      subject: `MSME invoices pending — ${amount} (Section 43B(h) note)`,
      body: `Dear Accounts Team,\n\nWe are a registered MSME supplier. ${buyer.invoices.length} invoice(s) totalling ${amount} remain unpaid, the oldest now ${buyer.oldestDaysOverdue} days past the appointed day under the MSMED Act.\n\nI wanted to flag one point that may be useful to you: under Section 43B(h) of the Income Tax Act, payments to MSME suppliers not made within the prescribed period cannot be claimed as a deduction for that year. Clearing these before year end avoids that disallowance at your end.\n\nFor completeness, statutory interest of approximately ${interest} has accrued under the Act. We would much rather simply receive the principal and continue working together.\n\nPlease let me know if any documentation would help you process this.\n\nRegards,\n${supplierName}`,
      channel,
      rationale: 'Template: 43B(h) framed as useful information for their finance team, not a threat.',
    };
  }

  return {
    subject: `Formal notice — overdue MSME payment of ${amount}`,
    body: `Dear Sir/Madam,\n\nDespite repeated follow-ups, ${buyer.invoices.length} invoice(s) totalling ${amount} remain unpaid. The oldest is ${buyer.oldestDaysOverdue} days past the appointed day under Section 15 of the MSMED Act, 2006.\n\nAs a registered MSME supplier we are entitled to compound interest with monthly rests at three times the RBI bank rate, currently estimated at ${interest}. Please also note that under Section 43B(h) of the Income Tax Act these amounts are not deductible for you until actually paid.\n\nWe would prefer to resolve this directly. If payment is not received within 15 days we will have no option but to refer the matter to the MSME Samadhaan portal.\n\nRegards,\n${supplierName}`,
    channel,
    rationale: 'Template: formal but courteous; states the remedy as fact rather than threat.',
  };
}
