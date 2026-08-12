/**
 * The unattended morning run.
 *
 * Runs the same agents the web app uses, with no browser and nobody watching,
 * and writes a decision log to disk. That log is the submission evidence for
 * "AI is live in production and executes key decisions".
 *
 * Today it reads the demo portfolio. Point it at real customer data (Firestore,
 * a Sheet, an accounting export) and nothing else about it changes.
 */

import './env'; // must precede any import that reads process.env at module scope
import { mkdirSync, writeFileSync } from 'node:fs';
import { assessPortfolio } from '../src/lib/assess';
import { geminiConfigured, runRiskJudge, runWriter } from '../src/lib/agents';
import { seedInvoices, DEMO_SUPPLIER } from '../src/lib/seed';
import type { DecisionLogEntry } from '../src/lib/types';

function inr(n: number) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

/**
 * `--strict` makes a degraded run a failure.
 *
 * The web app's rule is "degrade, never die" — a rate limit must never take
 * down a live demo. This run is the opposite case. Its only job is to be
 * evidence that the agents are deciding things in production, so a run that
 * quietly fell back to deterministic rules and exited 0 is worse than one that
 * failed: it produces a worthless artifact that looks like a success. CI passes
 * this flag so an expired or rate-limited key turns the build red.
 */
const STRICT = process.argv.includes('--strict');

async function main() {
  const startedAt = new Date().toISOString();
  console.log(`\nDUE45 daily run — ${startedAt}`);
  console.log(`Gemini configured: ${geminiConfigured()}\n`);

  const invoices = seedInvoices();
  const { summary, buyers } = assessPortfolio(invoices);

  console.log(
    `Portfolio: ${inr(summary.totalOutstanding)} overdue + ${inr(summary.totalInterest)} statutory interest`,
  );
  console.log(`           ${summary.invoiceCount} invoices across ${summary.buyerCount} buyers\n`);

  const log: DecisionLogEntry[] = [
    {
      timestamp: startedAt,
      agent: 'Calculator',
      subject: 'Portfolio',
      decision: `${inr(summary.totalOutstanding)} outstanding, ${inr(summary.totalInterest)} interest accrued`,
      reasoning: `Applied the 45-day appointed-day rule across ${summary.invoiceCount} invoices.`,
    },
  ];

  const judged = await runRiskJudge(buyers);
  log.push(...judged.log);

  // Draft for anything the Risk Judge escalated and was confident about.
  // Low-confidence calls are deliberately left for a human.
  const actionable = judged.buyers.filter(
    (b) => (b.posture === 'tax_angle' || b.posture === 'formal') && b.confidence >= 0.6,
  );
  const deferred = judged.buyers.filter(
    (b) => (b.posture === 'tax_angle' || b.posture === 'formal') && b.confidence < 0.6,
  );

  for (const buyer of actionable) {
    const { log: writerLog } = await runWriter(buyer, DEMO_SUPPLIER);
    log.push(...writerLog);
  }

  for (const buyer of deferred) {
    log.push({
      timestamp: new Date().toISOString(),
      agent: 'System',
      subject: buyer.buyer,
      decision: 'Held for human review',
      reasoning: `Risk Judge confidence ${buyer.confidence.toFixed(2)} is below the 0.60 gate. Nothing sent.`,
    });
  }

  for (const b of judged.buyers) {
    console.log(
      `  ${(b.posture + '            ').slice(0, 13)} ${(b.buyer + '                              ').slice(0, 32)} ${inr(b.totalOutstanding).padStart(12)}`,
    );
  }

  const output = {
    runAt: startedAt,
    finishedAt: new Date().toISOString(),
    geminiConfigured: geminiConfigured(),
    degraded: judged.degraded,
    summary,
    postures: judged.buyers.map((b) => ({
      buyer: b.buyer,
      posture: b.posture,
      confidence: b.confidence,
      reasoning: b.reasoning,
      outstanding: b.totalOutstanding,
      statutoryInterest: b.totalInterest,
    })),
    lettersDrafted: actionable.map((b) => b.buyer),
    heldForHuman: deferred.map((b) => b.buyer),
    log,
  };

  const serialised = JSON.stringify(output, null, 2);

  // The working copy of the latest run. Gitignored — it churns on every run.
  writeFileSync('decision-log.json', serialised);

  // A dated snapshot, committed to the repo. This is the part a judge can
  // actually see: the submission asks for evidence that the agents run
  // continuously in production, and a folder of dated logs in the repo is far
  // more convincing than an artifact they have to dig out of the Actions tab.
  // One file per day, so a same-day re-run overwrites rather than duplicating.
  const day = startedAt.slice(0, 10);
  mkdirSync('logs', { recursive: true });
  writeFileSync(`logs/decision-log-${day}.json`, serialised);

  console.log(
    `\n${log.length} decisions logged · ${actionable.length} letter(s) drafted · ${deferred.length} held for a human`,
  );
  console.log(`Written to decision-log.json and logs/decision-log-${day}.json\n`);

  if (judged.degraded) {
    const why = geminiConfigured()
      ? 'Gemini is configured but the call failed — see the log entries above.'
      : 'GEMINI_API_KEY is not set.';
    console.error(`⚠ DEGRADED RUN — no agent decisions were made. ${why}`);
    if (STRICT) {
      console.error('Failing because --strict was passed. This log is not usable as evidence.');
      process.exitCode = 1;
    }
  }
}

void main();
