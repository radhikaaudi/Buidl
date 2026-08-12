# DUE45

**An AI agent that gets small Indian businesses paid — using a law almost nobody uses.**

> Large buyers owe you ₹18 lakh. By law they also owe you ₹2.4 lakh in interest on top.
> DUE45 collects both — without costing you the client.

---

## The problem

A small supplier invoices a large buyer. Terms say 45 days. Payment arrives in 150, or never.

They know the number. They do nothing — because that buyer is most of their revenue, and
pushing means losing the account. So they borrow at 18% to cover payroll and wait.

**What they don't know:** the MSMED Act already requires payment to a registered MSME within
45 days, mandates compound interest at three times the RBI bank rate on delays, and — via
Section 43B(h) of the Income Tax Act — **denies the buyer a tax deduction until they actually
pay.**

That last point is the product. The supplier doesn't have to threaten anyone. A polite,
correctly-worded letter to the buyer's *finance team* pointing out their tax exposure turns the
buyer's own accountant into an ally. **That's how you get paid without a fight.**

---

## Running it

```bash
npm install
cp .env.example .env.local     # optional — add a free Gemini key
npm run dev                    # http://localhost:3000
```

Click **"See it with sample data"**. No key, no account, no setup required.

A free Gemini key (no credit card) is at <https://aistudio.google.com/apikey>. Without one the
app still works — it falls back to deterministic rules and templates, and says so in the UI.

```bash
npm run verify              # 24 checks on the interest maths and CSV import — no network
npm run smoke               # end-to-end against a running dev server
npx tsx scripts/daily.ts    # the unattended morning run
```

---

## What the AI actually decides

The point isn't writing a payment reminder. It's **deciding how hard each buyer can safely be
pushed** — and the governing rule is that *getting paid but losing the client is a failure.*

| Agent | Decision it owns |
|---|---|
| **Calculator** | Appointed day per invoice, compound interest with monthly rests, the buyer's 43B(h) exposure. Deterministic and fully tested. |
| **Risk Judge** | Weighs revenue concentration against how badly a buyer is behaving, and picks a posture. A buyer who is 60% of the supplier's revenue is handled with care however overdue they are. Emits a confidence score. |
| **Writer** | Picks the argument and register, drafts it in the supplier's voice, and explains why it chose that approach. |

Postures, softest to hardest: `leave_alone` → `gentle` → `tax_angle` → `formal`, plus
`never_contact` for buyers the supplier has ring-fenced.

**Watch the sample data for the decision that matters:** Bharat Auto is 64% of receivables and
180 days past its appointed day → `tax_angle`. Pinnacle Motors is 2% of receivables and *217*
days past → `formal`. Comparable staleness, opposite posture — concentration is the only
variable that differs between them. That inversion is the product.

Doing the arithmetic yourself and getting a smaller number? The appointed day is **15** days
from the invoice date where no payment terms were agreed in writing, and only stretches to 45
where they were (MSMED Act s.15, capped). The sample invoices carry no agreed terms, so their
clock starts at day 15.

**Confidence gate.** Below 0.60 the agent refuses to act and routes the buyer to a human. With
no API key confidence stays at the 0.5 baseline, so nothing auto-sends at all — the safe
default.

---

## Design rules, enforced in code

- **B2B invoices only.** Consumer debt collection is regulated differently and is not what this
  is.
- **Always first-party.** Letters go from the supplier's own address, in their own name. Never
  a law firm, never an agency, never impersonating anyone.
- **`never_contact` is absolute.** Enforced in the API route, not just hidden in the UI — the
  server returns 409 regardless of what the client sends.
- **Every calculation shows its working.** The UI surfaces the full derivation so the supplier's
  own CA can check it. We surface an estimate, never a legal determination.
- **Degrade, never die.** Every Gemini call has a deterministic fallback. A rate limit cannot
  take down a live demo.

---

## ⚠️ Verify before going live

The product's central claim rests on the current MSMED Act interest provisions and Section
43B(h). **Read the primary sources (msme.gov.in, incometaxindia.gov.in) and confirm with a CA
before selling this.** The bank rate in `src/lib/interest.ts` is a placeholder and is
user-editable in the UI for exactly this reason.

---

## Stack

Next.js 16 · TypeScript · Tailwind 4 · Gemini via the AI Studio API · GitHub Actions for the
unattended daily run.

Runs entirely on free tiers — no billing account, no credit card. The hackathon FAQ confirms the
AI Studio API satisfies the Google Cloud product requirement.

```
src/lib/interest.ts   MSMED interest maths (pure, tested)
src/lib/assess.ts     Deterministic portfolio assessment and default postures
src/lib/agents.ts     Gemini agents — server-only
src/lib/parse.ts      Tally / Zoho / QuickBooks / Excel CSV import
scripts/verify.ts     Domain logic checks
scripts/daily.ts      The unattended morning run → decision-log.json
```

`decision-log.json` from the daily run is the "AI is live in production and executes key
decisions" evidence — every call, timestamped, with its reasoning.
