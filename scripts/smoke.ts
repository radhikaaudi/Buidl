/**
 * End-to-end smoke test against a running dev server.
 * Run: npm run dev  (in one shell)  then  npm run smoke
 */

import { seedInvoices } from '../src/lib/seed';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';

function inr(n: number) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

async function main() {
  const analyzeRes = await fetch(`${BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ invoices: seedInvoices(), bankRate: 6 }),
  });

  const data = await analyzeRes.json();
  console.log(`\n/api/analyze → HTTP ${analyzeRes.status}   degraded=${data.degraded}`);

  if (!analyzeRes.ok) {
    console.error(data);
    process.exit(1);
  }

  console.log(
    `\nHEADLINE  ${inr(data.summary.totalOutstanding)} overdue  +  ${inr(data.summary.totalInterest)} statutory interest`,
  );
  console.log(
    `          ${data.summary.invoiceCount} invoices · ${data.summary.buyerCount} buyers · worst ${data.summary.worstDaysOverdue}d\n`,
  );

  console.log('POSTURE        BUYER                                    OWED  SHARE  OLDEST');
  for (const b of data.buyers) {
    console.log(
      (b.posture + '              ').slice(0, 15) +
        (b.buyer + '                                  ').slice(0, 34) +
        inr(b.totalOutstanding).padStart(11) +
        `${Math.round(b.concentration * 100)}%`.padStart(7) +
        `${b.oldestDaysOverdue}d`.padStart(8),
    );
  }

  const top = data.buyers[0];
  console.log(`\nRISK JUDGE on ${top.buyer}:\n  "${top.reasoning}"`);
  console.log(`  action: ${top.recommendedAction}  (confidence ${top.confidence})`);

  const letterRes = await fetch(`${BASE}/api/letter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ buyer: top, supplierName: 'Shreeji Precision Works' }),
  });
  const letterData = await letterRes.json();
  console.log(`\n/api/letter → HTTP ${letterRes.status}   degraded=${letterData.degraded}`);
  if (letterRes.ok) {
    console.log(`\nSUBJECT: ${letterData.letter.subject}`);
    console.log(`CHANNEL: ${letterData.letter.channel}\n`);
    console.log(letterData.letter.body);
  }

  // A never_contact buyer must be refused server-side, not merely hidden in the UI.
  const guard = await fetch(`${BASE}/api/letter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ buyer: { ...top, posture: 'never_contact' }, supplierName: 'X' }),
  });
  console.log(
    `\nnever_contact guard → HTTP ${guard.status} ${guard.status === 409 ? '(correctly refused)' : '(SHOULD BE 409)'}`,
  );
  if (guard.status !== 409) process.exit(1);

  console.log('\nSmoke test passed.\n');
}

void main();
