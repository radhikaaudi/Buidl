import { NextResponse } from 'next/server';
import { assessPortfolio, today } from '@/lib/assess';
import { geminiConfigured, runRiskJudge } from '@/lib/agents';
import { DEFAULT_BANK_RATE } from '@/lib/interest';
import type { AnalysisResult, DecisionLogEntry, Invoice } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

interface Body {
  invoices?: Invoice[];
  bankRate?: number;
  neverContact?: string[];
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: 'Request body was not valid JSON.' }, { status: 400 });
  }

  const invoices = body.invoices ?? [];
  if (!Array.isArray(invoices) || invoices.length === 0) {
    return NextResponse.json({ error: 'No invoices supplied.' }, { status: 400 });
  }
  if (invoices.length > 5000) {
    return NextResponse.json(
      { error: 'That is more than 5,000 invoices — please split the file.' },
      { status: 413 },
    );
  }

  const bankRate =
    typeof body.bankRate === 'number' && body.bankRate > 0 && body.bankRate < 50
      ? body.bankRate
      : DEFAULT_BANK_RATE;

  const started = Date.now();
  const log: DecisionLogEntry[] = [
    {
      timestamp: new Date().toISOString(),
      agent: 'Calculator',
      subject: 'Portfolio',
      decision: `Assessed ${invoices.length} invoice(s) as of ${today()}`,
      reasoning: `Applied the 45-day appointed-day rule and compound interest with monthly rests at ${bankRate}% x 3 = ${bankRate * 3}% p.a.`,
    },
  ];

  const { summary, buyers } = assessPortfolio(invoices, {
    bankRate,
    neverContact: body.neverContact,
  });

  const judged = await runRiskJudge(buyers);
  log.push(...judged.log);

  log.push({
    timestamp: new Date().toISOString(),
    agent: 'System',
    subject: 'Run complete',
    decision: `${judged.buyers.length} buyer(s) assessed in ${Date.now() - started}ms`,
    reasoning: geminiConfigured()
      ? 'Gemini was available for posture decisions.'
      : 'Gemini was not configured; deterministic rules produced the postures.',
  });

  const result: AnalysisResult = {
    summary,
    buyers: judged.buyers,
    log,
    degraded: judged.degraded,
  };

  return NextResponse.json(result);
}
