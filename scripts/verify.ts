/**
 * Sanity checks for the pure domain logic. No network, no API key.
 * Run: npm run verify
 */

import assert from 'node:assert/strict';
import {
  appointedDay,
  computeInterest,
  daysBetween,
  addDays,
  taxExposure,
  isCovered,
  STATUTORY_DAYS,
  STATUTORY_DAYS_NO_AGREEMENT,
} from '../src/lib/interest';
import { assessPortfolio, defaultPosture } from '../src/lib/assess';
import { parseInvoiceCSV, parseFlexibleDate, parseAmount, mapHeaders } from '../src/lib/parse';
import { seedInvoices, seedCSV } from '../src/lib/seed';

let passed = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`  ok  ${name}`);
  } catch (error) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

console.log('\nDates & appointed day');

check('no written agreement means 15 days, not 45', () => {
  const ad = appointedDay({
    id: '1', buyer: 'X', invoiceNumber: '1', invoiceDate: '2026-01-01', amount: 1000,
  });
  assert.equal(ad, addDays('2026-01-01', STATUTORY_DAYS_NO_AGREEMENT));
  assert.equal(ad, '2026-01-16');
});

check('an agreed date earlier than 45 days wins', () => {
  const ad = appointedDay({
    id: '1', buyer: 'X', invoiceNumber: '1', invoiceDate: '2026-01-01',
    dueDate: '2026-01-20', amount: 1000,
  });
  assert.equal(ad, '2026-01-20');
});

check('an agreed date beyond 45 days is capped, not honoured', () => {
  const ad = appointedDay({
    id: '1', buyer: 'X', invoiceNumber: '1', invoiceDate: '2026-01-01',
    dueDate: '2026-06-01', amount: 1000,
  });
  assert.equal(ad, addDays('2026-01-01', STATUTORY_DAYS));
});

check('day arithmetic survives a DST boundary', () => {
  assert.equal(daysBetween('2026-03-01', '2026-04-01'), 31);
  assert.equal(daysBetween('2026-10-01', '2026-11-01'), 31);
});

console.log('\nStatutory interest');

check('nothing accrues before the appointed day', () => {
  assert.equal(computeInterest(100000, 0).interest, 0);
  assert.equal(computeInterest(100000, -5).interest, 0);
});

check('compounds monthly at 3x the bank rate', () => {
  // 6% bank rate -> 18% p.a. -> 1.5%/month. 3 whole months on 1,00,000.
  const r = computeInterest(100000, 90, 6);
  const expected = 100000 * Math.pow(1.015, 3) - 100000;
  assert.equal(r.monthsCompounded, 3);
  assert.equal(r.residualDays, 0);
  assert.ok(Math.abs(r.interest - expected) < 0.01, `got ${r.interest}, want ${expected}`);
});

check('part-months accrue pro-rata rather than compounding', () => {
  const r = computeInterest(100000, 105, 6);
  assert.equal(r.monthsCompounded, 3);
  assert.equal(r.residualDays, 15);
  const compounded = 100000 * Math.pow(1.015, 3);
  const expected = compounded - 100000 + compounded * 0.015 * 0.5;
  assert.ok(Math.abs(r.interest - expected) < 0.01);
});

check('interest grows with time and with the rate', () => {
  const a = computeInterest(500000, 60, 6).interest;
  const b = computeInterest(500000, 180, 6).interest;
  const c = computeInterest(500000, 60, 9).interest;
  assert.ok(b > a, 'longer overdue must owe more');
  assert.ok(c > a, 'higher bank rate must owe more');
});

check('the working is shown for a CA to verify', () => {
  const r = computeInterest(284000, 150, 6);
  assert.ok(r.workings.length >= 4);
  assert.ok(r.workings.join(' ').includes('confirm with your CA'));
});

check('43B(h) exposure is the disallowed deduction at the tax rate', () => {
  assert.equal(taxExposure(400000, 25), 100000);
});

check('only micro and small enterprises get the statutory remedies', () => {
  assert.equal(isCovered('micro'), true);
  assert.equal(isCovered('small'), true);
  assert.equal(isCovered('medium'), false, 'medium enterprises are NOT covered by 43B(h)');
  assert.equal(isCovered('unregistered'), false);
});

console.log('\nPosture rules');

check('a dominant buyer is never escalated to formal', () => {
  assert.notEqual(defaultPosture(300, 0.62, false), 'formal');
  assert.equal(defaultPosture(300, 0.62, false), 'tax_angle');
});

check('a small, very stale buyer does reach formal', () => {
  assert.equal(defaultPosture(200, 0.05, false), 'formal');
});

check('a habitual but reliable payer is left alone', () => {
  assert.equal(defaultPosture(30, 0.1, true), 'leave_alone');
});

console.log('\nCSV import');

check('recognises Tally-style headers', () => {
  const m = mapHeaders(['Party Name', 'Voucher No', 'Invoice Date', 'Amount']);
  assert.equal(m.buyer, 'Party Name');
  assert.equal(m.invoiceNumber, 'Voucher No');
  assert.equal(m.invoiceDate, 'Invoice Date');
  assert.equal(m.amount, 'Amount');
});

check('"Invoice Date" is not stolen by the invoice-number matcher', () => {
  const m = mapHeaders(['Customer', 'Invoice Number', 'Invoice Date', 'Total']);
  assert.equal(m.invoiceNumber, 'Invoice Number');
  assert.equal(m.invoiceDate, 'Invoice Date');
});

check('reads dd/mm/yyyy as well as ISO', () => {
  assert.equal(parseFlexibleDate('2026-03-09'), '2026-03-09');
  assert.equal(parseFlexibleDate('09/03/2026'), '2026-03-09');
  assert.equal(parseFlexibleDate('25/12/2025'), '2025-12-25');
  assert.equal(parseFlexibleDate('nonsense'), null);
});

check('strips rupee symbols, commas and brackets', () => {
  assert.equal(parseAmount('₹1,84,000'), 184000);
  assert.equal(parseAmount(' 2,500.50 '), 2500.5);
  assert.equal(parseAmount('(1,200)'), -1200);
  assert.equal(parseAmount(''), 0);
});

check('round-trips the seed data through CSV', () => {
  const { invoices, warnings } = parseInvoiceCSV(seedCSV());
  assert.equal(invoices.length, seedInvoices().length, warnings.join(' | '));
  assert.equal(warnings.length, 0, warnings.join(' | '));
});

check('bad rows are skipped, not fatal', () => {
  const csv = 'Party,Invoice Date,Amount\nGood Co,2026-01-01,5000\n,2026-01-01,5000\nNo Amt,2026-01-01,0\n';
  const out = parseInvoiceCSV(csv);
  assert.equal(out.invoices.length, 1);
  assert.equal(out.skipped, 2);
});

console.log('\nPortfolio assessment');

check('produces a headline number worth showing a customer', () => {
  const { summary, buyers } = assessPortfolio(seedInvoices());
  assert.ok(summary.totalOutstanding > 1_500_000, `only ${summary.totalOutstanding}`);
  assert.ok(summary.totalInterest > 50_000, `interest only ${summary.totalInterest}`);
  assert.equal(summary.buyerCount, 9);
  assert.ok(buyers[0].concentration > 0.5, 'the dominant buyer should dominate');
  console.log(
    `        → ₹${Math.round(summary.totalOutstanding).toLocaleString('en-IN')} overdue` +
      ` + ₹${Math.round(summary.totalInterest).toLocaleString('en-IN')} interest` +
      ` across ${summary.invoiceCount} invoices, ${summary.buyerCount} buyers`,
  );
});

check('fully paid invoices drop out', () => {
  const { summary } = assessPortfolio(seedInvoices());
  const raw = seedInvoices().length;
  assert.ok(summary.invoiceCount < raw, 'the settled invoice should be excluded');
});

check('never_contact is respected absolutely', () => {
  const { buyers } = assessPortfolio(seedInvoices(), {
    neverContact: ['Bharat Auto Components Ltd'],
  });
  const b = buyers.find((x) => x.buyer === 'Bharat Auto Components Ltd');
  assert.equal(b?.posture, 'never_contact');
});

check('buyers are ranked by what they owe', () => {
  const { buyers } = assessPortfolio(seedInvoices());
  for (let i = 1; i < buyers.length; i++) {
    assert.ok(buyers[i - 1].totalClaim >= buyers[i].totalClaim);
  }
});

check('totals reconcile against the per-buyer figures', () => {
  const { summary, buyers } = assessPortfolio(seedInvoices());
  const sum = buyers.reduce((s, b) => s + b.totalOutstanding, 0);
  assert.ok(Math.abs(sum - summary.totalOutstanding) < 1);
});

console.log(`\n${passed} checks passed.${process.exitCode ? ' Some FAILED.' : ''}\n`);
