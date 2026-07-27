import { NextResponse } from 'next/server';
import { runWriter } from '@/lib/agents';
import type { BuyerAssessment } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

interface Body {
  buyer?: BuyerAssessment;
  supplierName?: string;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: 'Request body was not valid JSON.' }, { status: 400 });
  }

  const { buyer } = body;
  if (!buyer?.buyer) {
    return NextResponse.json({ error: 'No buyer supplied.' }, { status: 400 });
  }

  // Enforced server-side as well as in the UI: a ring-fenced buyer is never
  // written to, whatever the client asks for.
  if (buyer.posture === 'never_contact') {
    return NextResponse.json(
      { error: 'This buyer is marked never-contact. No letter will be drafted.' },
      { status: 409 },
    );
  }

  const supplierName = (body.supplierName ?? '').trim() || 'Your Company';
  const { letter, log, degraded } = await runWriter(buyer, supplierName);

  return NextResponse.json({ letter, log, degraded });
}
