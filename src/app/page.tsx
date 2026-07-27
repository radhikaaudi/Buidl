import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'DUE45 — get paid what your buyers owe you',
  description:
    'Large buyers owe Indian suppliers lakhs in overdue invoices. The law says they owe interest on top. DUE45 collects both — without costing you the client.',
};

export default function Landing() {
  return (
    <div className="bg-white text-slate-900">
      <Nav />
      <Hero />
      <TrustBar />
      <Problem />
      <TheLaw />
      <HowItWorks />
      <Differentiator />
      <Pricing />
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── nav */

function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link href="/" className="text-lg font-bold tracking-tight">
          DUE<span className="text-amber-600">45</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
          <a href="#problem" className="transition hover:text-slate-900">
            The problem
          </a>
          <a href="#law" className="transition hover:text-slate-900">
            Your legal right
          </a>
          <a href="#how" className="transition hover:text-slate-900">
            How it works
          </a>
          <a href="#pricing" className="transition hover:text-slate-900">
            Pricing
          </a>
        </nav>

        <Link
          href="/app"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Check what you&rsquo;re owed
        </Link>
      </div>
    </header>
  );
}

/* ────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_70%_-10%,rgb(254_243_199),transparent)]"
      />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            For MSME suppliers who are tired of waiting
          </span>

          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Your buyers owe you&nbsp;₹18&nbsp;lakh.
            <br />
            <span className="text-amber-600">The law says they owe interest on top.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Most small suppliers never claim it — because chasing a big customer feels like
            risking the account. DUE45 collects both the principal and the statutory interest,
            using a tax rule that gives your buyer&rsquo;s own finance team a reason to pay you.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="rounded-lg bg-amber-500 px-6 py-3 text-base font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400"
            >
              See what you&rsquo;re owed — free
            </Link>
            <a
              href="#how"
              className="rounded-lg border border-slate-300 px-6 py-3 text-base font-medium text-slate-700 transition hover:bg-slate-50"
            >
              How it works
            </a>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            No card. No signup. Upload your outstanding list and see the number in 90 seconds.
          </p>
        </div>

        <MockScreen />
      </div>
    </section>
  );
}

/** A quiet, honest mock of the actual product screen. */
function MockScreen() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 shadow-2xl shadow-slate-300/50 sm:p-6">
      <div className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
      </div>

      <p className="mt-5 text-sm text-slate-400">Your buyers are holding</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">₹22,22,500</p>
      <p className="mt-1 text-base font-medium text-amber-400">
        + ₹1,57,212 you are legally owed on top
      </p>

      <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-5">
        <MockRow
          name="Bharat Auto Components"
          amount="₹14,24,000"
          tag="Tax angle"
          tone="amber"
          meta="64% of your book · 180d"
        />
        <MockRow
          name="Sterling Engineering"
          amount="₹2,88,500"
          tag="Tax angle"
          tone="amber"
          meta="13% of your book · 223d"
        />
        <MockRow
          name="Kesari Industries"
          amount="₹1,09,500"
          tag="Leave alone"
          tone="emerald"
          meta="always pays · 47d"
        />
        <MockRow
          name="Pinnacle Motors"
          amount="₹38,500"
          tag="Formal notice"
          tone="rose"
          meta="2% of your book · 217d"
        />
      </div>
    </div>
  );
}

function MockRow({
  name,
  amount,
  tag,
  tone,
  meta,
}: {
  name: string;
  amount: string;
  tag: string;
  tone: 'amber' | 'emerald' | 'rose';
  meta: string;
}) {
  const tones = {
    amber: 'bg-amber-950 text-amber-300 ring-amber-900',
    emerald: 'bg-emerald-950 text-emerald-300 ring-emerald-900',
    rose: 'bg-rose-950 text-rose-300 ring-rose-900',
  };
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-200">{name}</p>
        <p className="truncate text-xs text-slate-500">{meta}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${tones[tone]}`}
        >
          {tag}
        </span>
        <span className="w-24 text-right text-sm tabular-nums text-slate-300">{amount}</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────── trust bar */

function TrustBar() {
  const items = [
    'Letters go from your email, in your name',
    'Nothing is sent without your approval',
    'We are not a collections agency',
    'Every calculation shows its working',
  ];
  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-3 px-5 py-6 text-sm text-slate-600 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {items.map((t) => (
          <div key={t} className="flex items-start gap-2">
            <Tick />
            <span>{t}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Tick() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className="mt-0.5 h-4 w-4 shrink-0 fill-emerald-600"
    >
      <path d="M8.1 13.6 5 10.5l-1.1 1.1 4.2 4.2 8-8L15 6.7z" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────── problem */

function Problem() {
  return (
    <section id="problem" className="border-b border-slate-200">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          You already know the number.
        </h2>

        <div className="mt-8 space-y-5 text-lg leading-relaxed text-slate-600">
          <p>
            Ramesh runs a small factory in Pune. Twelve workers. He supplies parts to a large,
            well-known company. The purchase order says payment in 45 days.
          </p>
          <p className="font-medium text-slate-900">It has been 150 days.</p>
          <p>
            He knows the figure. ₹18 lakh. He thinks about it every morning. So why doesn&rsquo;t
            he simply ask for his money?
          </p>
          <p>
            Because that one buyer is 60% of his business. Push too hard and he loses them. Lose
            them and he shuts down, and twelve people lose their jobs.
          </p>
          <p>
            So he sends a polite email that gets ignored. He calls accounts and hears
            &ldquo;it&rsquo;s in process, sir.&rdquo; And he borrows ₹5 lakh at 18% to pay his own
            workers this month.
          </p>
          <p className="border-l-2 border-amber-500 pl-5 font-medium text-slate-900">
            He is paying interest on a loan, because somebody else didn&rsquo;t pay him on time.
          </p>
          <p>
            This is not a rare story. Late payment is one of the main reasons small businesses in
            India close. Not bad products. Not bad management. Just money that was earned, was
            owed, and never arrived.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── law */

function TheLaw() {
  return (
    <section id="law" className="border-b border-slate-200 bg-slate-900 text-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-sm font-medium uppercase tracking-wide text-amber-400">
          What almost nobody knows
        </p>
        <h2 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
          The law is already on your side. You just have to use it.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
          If your business is registered as a micro or small enterprise under Udyam, three things
          are already true — whether or not anyone has ever told you.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <LawCard
            n="01"
            title="45 days, then the clock starts"
            body="Your buyer must pay within 45 days where there is a written agreement, or 15 days where there isn't. An agreed period longer than 45 days does not hold."
            cite="MSMED Act, s.15"
          />
          <LawCard
            n="02"
            title="Three times the bank rate"
            body="Past that date, compound interest with monthly rests accrues at three times the RBI bank rate. On ₹18 lakh sitting for five months, that is lakhs — not a rounding error."
            cite="MSMED Act, s.16"
          />
          <LawCard
            n="03"
            title="Their tax deduction is on the line"
            body="Until your buyer actually pays you, they cannot claim that expense against their taxes. Not paying you costs them real money at year end."
            cite="Income Tax Act, s.43B(h)"
            highlight
          />
        </div>

        <div className="mt-10 rounded-2xl border border-slate-700 bg-slate-800/60 p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-amber-400">
            The third one is why this works
          </h3>
          <p className="mt-4 text-lg leading-relaxed text-slate-200">
            You don&rsquo;t have to threaten anybody. You just have to write a calm, correct letter
            to your buyer&rsquo;s <em>finance team</em> pointing out that this unpaid invoice is
            going to cost them at tax time.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-slate-300">
            Suddenly their own accountant is on your side. The finance department now has a reason
            to release your payment that has nothing to do with being nice to you.
          </p>
          <p className="mt-4 text-lg font-medium text-white">
            That is how you get paid without a fight.
          </p>
        </div>
      </div>
    </section>
  );
}

function LawCard({
  n,
  title,
  body,
  cite,
  highlight,
}: {
  n: string;
  title: string;
  body: string;
  cite: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-6 ${
        highlight ? 'border-amber-500/50 bg-amber-500/5' : 'border-slate-700 bg-slate-800/40'
      }`}
    >
      <span className="font-mono text-xs text-slate-500">{n}</span>
      <h3 className="mt-2 text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">{body}</p>
      <p className="mt-4 text-xs text-slate-500">{cite}</p>
    </div>
  );
}

/* ──────────────────────────────────────────────────── how it works */

function HowItWorks() {
  const steps = [
    {
      n: '1',
      title: 'Show us your outstanding list',
      body: 'Export from Tally, Zoho, QuickBooks or Excel and drop the file in. We read the columns automatically — there is no template to fill.',
    },
    {
      n: '2',
      title: 'See the real number',
      body: 'Not just the invoice total. We add the statutory interest each invoice has earned, and show the full calculation so your CA can check every rupee.',
    },
    {
      n: '3',
      title: 'We decide who to chase, and how hard',
      body: 'The buyer who is 60% of your revenue is handled differently from the one who owes ₹38,000 and has ignored you for seven months. You approve every decision.',
    },
    {
      n: '4',
      title: 'The letters go out in your name',
      body: 'Written in your voice, from your email address. We follow up on schedule, read the replies, and escalate only when it is warranted.',
    },
  ];

  return (
    <section id="how" className="border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          From your books to their bank transfer
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Four steps. The first one takes about ninety seconds.
        </p>

        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          {steps.map((s) => (
            <div key={s.n} className="flex gap-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                {s.n}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────── differentiator */

function Differentiator() {
  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-amber-600">
              The part that matters
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Getting paid but losing the client is a failure.
            </h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-600">
              <p>
                Every other tool sends the same reminder to everybody on the same schedule. That
                is exactly why nobody uses them — one wrong email to your biggest customer and
                you have a much larger problem than an unpaid invoice.
              </p>
              <p>
                So before anything is written, DUE45 works out how much of your business each
                buyer represents, how they have behaved historically, and what is genuinely at
                stake.
              </p>
              <p className="font-medium text-slate-900">
                Some buyers get a formal notice. Some get a friendly reminder. And some get left
                alone entirely, because chasing them would cost you goodwill and gain you nothing.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              A real decision from the system
            </p>

            <div className="mt-5 rounded-xl bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">Bharat Auto Components Ltd</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                  Tax angle
                </span>
              </div>
              <p className="mt-3 leading-relaxed text-slate-600">
                &ldquo;This buyer accounts for 64% of your total receivables, so preserving this
                relationship is paramount. Reaching out to their finance team about Section 43B(h)
                gives them a self-interested reason to clear your dues without endangering your
                main revenue source.&rdquo;
              </p>
              <p className="mt-3 text-xs text-slate-500">180 days overdue · ₹14,24,000</p>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">Pinnacle Motors</span>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-800 ring-1 ring-rose-200">
                  Formal notice
                </span>
              </div>
              <p className="mt-3 leading-relaxed text-slate-600">
                Smaller share of your book, repeatedly unresponsive. Escalation is proportionate
                here.
              </p>
              <p className="mt-3 text-xs text-slate-500">217 days overdue · ₹38,500</p>
            </div>

            <p className="mt-5 text-sm text-slate-500">
              Note the second buyer is older and is treated more firmly than the first. That is
              deliberate — the risk to you is lower.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── pricing */

function Pricing() {
  return (
    <section id="pricing" className="border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          You already have the money. We just help you get it.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Pick whichever suits you. Seeing what you are owed is always free.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <PlanCard
            name="See the number"
            price="Free"
            unit=""
            body="Upload your outstanding list and get the full picture — principal, statutory interest, and which buyers are worth pursuing."
            features={[
              'Unlimited invoice analysis',
              'Statutory interest, itemised',
              'Full calculation shown',
              'No card required',
            ]}
            cta="Start now"
          />
          <PlanCard
            name="Always on"
            price="₹2,999"
            unit="/month"
            body="The agent watches every invoice continuously and chases on your behalf, in your name, on a schedule you never have to remember."
            features={[
              'Everything in Free',
              'Automatic follow-up ladder',
              'Section 43B(h) letters',
              'Reply handling and escalation',
              'MSME Samadhaan filing prepared',
            ]}
            cta="Talk to us"
            featured
          />
          <PlanCard
            name="Success fee"
            price="8%"
            unit="of what we recover"
            body="Prefer to pay only on results? We take a share of the principal recovered, plus a share of any statutory interest collected."
            features={[
              'Nothing upfront',
              '8% of principal recovered',
              '25% of interest collected',
              'You pay only when money lands',
            ]}
            cta="Talk to us"
          />
        </div>
      </div>
    </section>
  );
}

function PlanCard({
  name,
  price,
  unit,
  body,
  features,
  cta,
  featured,
}: {
  name: string;
  price: string;
  unit: string;
  body: string;
  features: string[];
  cta: string;
  featured?: boolean;
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border p-7 ${
        featured
          ? 'border-slate-900 bg-slate-900 text-white shadow-xl'
          : 'border-slate-200 bg-white'
      }`}
    >
      {featured && (
        <span className="mb-3 self-start rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-semibold text-slate-950">
          Most suppliers pick this
        </span>
      )}
      <h3 className={`text-sm font-medium ${featured ? 'text-slate-300' : 'text-slate-500'}`}>
        {name}
      </h3>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="text-3xl font-bold tracking-tight">{price}</span>
        <span className={`text-sm ${featured ? 'text-slate-400' : 'text-slate-500'}`}>
          {unit}
        </span>
      </p>
      <p
        className={`mt-4 text-sm leading-relaxed ${featured ? 'text-slate-300' : 'text-slate-600'}`}
      >
        {body}
      </p>

      <ul className="mt-6 flex-1 space-y-2.5 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <svg
              viewBox="0 0 20 20"
              aria-hidden
              className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? 'fill-amber-400' : 'fill-emerald-600'}`}
            >
              <path d="M8.1 13.6 5 10.5l-1.1 1.1 4.2 4.2 8-8L15 6.7z" />
            </svg>
            <span className={featured ? 'text-slate-200' : 'text-slate-600'}>{f}</span>
          </li>
        ))}
      </ul>

      <Link
        href="/app"
        className={`mt-7 rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition ${
          featured
            ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            : 'border border-slate-300 text-slate-800 hover:bg-slate-50'
        }`}
      >
        {cta}
      </Link>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── faq */

function Faq() {
  const qs = [
    {
      q: 'Will this annoy my buyer and cost me the account?',
      a: 'That is the first thing we designed around. You can mark any buyer as never-contact and nothing will ever be sent to them. For everyone else, the system weighs how much of your revenue they represent before deciding how firmly to write — and it deliberately leaves habitual-but-reliable payers alone. Most letters lead with the tax point, which reads as helpful information to a finance team rather than as a complaint.',
    },
    {
      q: 'Are you a collections agency?',
      a: 'No. Every letter goes from your own email address, in your own name, as your business. We never contact anyone as a third party, never present ourselves as lawyers, and never take over the relationship. We prepare; you send.',
    },
    {
      q: 'Do I need to be registered as an MSME?',
      a: 'Yes — the interest and the tax provisions apply to micro and small enterprises registered under Udyam. Medium enterprises are not covered. If you are not yet registered, it is free at udyamregistration.gov.in and takes a few minutes.',
    },
    {
      q: 'What if I never signed a written agreement?',
      a: 'Then your buyer had 15 days, not 45 — which usually means you are owed more, not less. The system handles both cases automatically based on whether an agreed due date exists.',
    },
    {
      q: 'Is the interest figure something I can rely on?',
      a: 'Treat it as a well-documented estimate. Every calculation shows its full working on screen — the rate applied, the months compounded, the arithmetic — precisely so your own CA can verify it in a few minutes. We deliberately round conservatively.',
    },
    {
      q: 'What happens if the buyer still refuses to pay?',
      a: 'The MSME Samadhaan portal is a free government facility for exactly this, and it does not require a lawyer. We prepare the filing for you. Whether you submit it is entirely your decision.',
    },
    {
      q: 'What happens to my invoice data?',
      a: 'It is used to produce your analysis and your letters, and nothing else. We do not sell it, we do not share it with your buyers, and we do not need your bank credentials at any point.',
    },
  ];

  return (
    <section className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          The questions people actually ask
        </h2>

        <div className="mt-10 space-y-3">
          {qs.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border border-slate-200 bg-white px-5 py-4 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">
                {item.q}
                <span className="shrink-0 text-xl leading-none text-slate-400 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────── final cta */

function FinalCta() {
  return (
    <section className="bg-slate-900 text-white">
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Find out what you are actually owed.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
          It takes ninety seconds and costs nothing. Most suppliers are surprised by the interest
          figure — it is usually larger than they expected, and it has been accruing the whole
          time.
        </p>
        <Link
          href="/app"
          className="mt-8 inline-block rounded-lg bg-amber-400 px-7 py-3.5 text-base font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          See what you&rsquo;re owed — free
        </Link>
        <p className="mt-4 text-sm text-slate-400">No card. No signup. Nothing sent to anyone.</p>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────── footer */

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-sm">
            <p className="text-lg font-bold text-white">
              DUE<span className="text-amber-500">45</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Helping Indian MSME suppliers collect what their buyers already owe them.
            </p>
          </div>

          <div className="flex gap-12 text-sm">
            <div>
              <p className="font-medium text-white">Product</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link href="/app" className="transition hover:text-white">
                    Check what you&rsquo;re owed
                  </Link>
                </li>
                <li>
                  <a href="#how" className="transition hover:text-white">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="transition hover:text-white">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-white">Useful links</p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href="https://udyamregistration.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    Udyam registration
                  </a>
                </li>
                <li>
                  <a
                    href="https://samadhaan.msme.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    MSME Samadhaan
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-10 border-t border-slate-800 pt-6 text-xs leading-relaxed text-slate-500">
          DUE45 prepares documents for you to send from your own address. We are not a law firm,
          not a collections agency, and we do not provide legal or tax advice. Interest figures
          are estimates based on the MSMED Act and the RBI bank rate you supply, and every
          calculation shows its working so your chartered accountant can verify it. Please confirm
          your position with a qualified professional before relying on any figure shown.
        </p>
      </div>
    </footer>
  );
}
