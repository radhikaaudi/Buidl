import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal } from '@/components/landing/Reveal';
import { Counter } from '@/components/landing/Counter';
import { HeroVisual } from '@/components/landing/HeroVisual';
import { MotionProvider } from '@/components/landing/MotionProvider';
import { ScrollProgress } from '@/components/landing/ScrollProgress';
import { Marquee } from '@/components/landing/Marquee';
import { SpotlightCard } from '@/components/landing/SpotlightCard';

export const metadata: Metadata = {
  title: 'DUE45 — get paid without the awkward chase',
  description:
    'An AI agent that chases your overdue B2B invoices, claims the statutory interest you are legally owed, and knows which buyers to leave alone. Pay only on what it recovers.',
};

export default function Landing() {
  return (
    <MotionProvider>
      <div className="bg-[#05070a] text-slate-200">
        <Nav />
        <Hero />
        <LogoStrip />
        <Stats />
        <HowItWorks />
        <Features />
        <TheLever />
        <Pricing />
        <Testimonials />
        <ClosingCta />
        <Footer />
      </div>
    </MotionProvider>
  );
}

/* ──────────────────────────────────────────────────────────────── nav */

function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#05070a]/80 backdrop-blur-xl">
      <ScrollProgress />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link href="/" className="text-lg font-bold tracking-tight text-white">
          DUE<span className="text-emerald-400">45</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          {[
            ['How it works', '#how'],
            ['Why it works', '#lever'],
            ['Pricing', '#pricing'],
          ].map(([label, href]) => (
            <a key={href} href={href} className="transition-colors hover:text-white">
              {label}
            </a>
          ))}
        </nav>

        <Link
          href="/app"
          className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-[#05070a] shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.03] hover:bg-emerald-300 hover:shadow-emerald-400/30 active:scale-100"
        >
          Connect your invoices
        </Link>
      </div>
    </header>
  );
}

/* ─────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="aurora absolute -top-40 left-1/2 h-[38rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.14),transparent)]" />
        <div className="absolute -top-20 right-0 h-[28rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgba(245,158,11,0.07),transparent)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/25 to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-300">
              <span className="relative flex h-1.5 w-1.5">
                <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Built for Indian MSME suppliers
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-6 text-[2.6rem] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-[4.1rem]">
              Get paid without
              <br />
              <span className="text-sweep">the awkward chase.</span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
              DUE45 is an AI agent that works your overdue invoices for you — it calculates the
              statutory interest your buyers legally owe, decides how hard each one can safely be
              pushed, and writes the follow-ups in your name.
              <span className="text-slate-200"> You never send that message again.</span>
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="group rounded-xl bg-emerald-400 px-6 py-3.5 text-base font-semibold text-[#05070a] shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.03] hover:bg-emerald-300 hover:shadow-emerald-400/40 active:scale-100"
              >
                Connect your invoices
                <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <a
                href="#how"
                className="rounded-xl border border-white/10 px-6 py-3.5 text-base font-medium text-slate-300 transition-all hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
              >
                See how it works
              </a>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <p className="mt-5 text-sm text-muted">
              Free to see what you&rsquo;re owed · No card · Nothing sent without your approval
            </p>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <HeroVisual />
        </Reveal>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────── logo strip */

function LogoStrip() {
  return (
    <section className="border-y border-white/5 bg-white/[0.015]">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:px-8">
        <Reveal>
          <p className="text-center text-xs uppercase tracking-[0.2em] text-muted">
            Reads your books straight out of
          </p>
        </Reveal>

        {/* Spacing lives on the items, not as a gap on the track — see the
            marquee note in globals.css. */}
        <Marquee className="mt-5" durationSec={30} repeat={3}>
          {['Tally', 'Zoho Books', 'QuickBooks', 'Busy', 'Excel / CSV'].map((n) => (
            <span
              key={n}
              className="px-7 text-base font-semibold whitespace-nowrap text-muted transition-colors hover:text-slate-300"
            >
              {n}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────── stats */

function Stats() {
  return (
    <section className="border-b border-white/5">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <p className="text-center text-xs uppercase tracking-[0.2em] text-muted">
            From the demo portfolio, computed live
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              value: <Counter to={2222500} prefix="₹" indian />,
              label: 'Sitting unpaid with buyers',
            },
            {
              value: <Counter to={157212} prefix="₹" indian />,
              label: 'Statutory interest owed on top',
              accent: true,
            },
            { value: <Counter to={27} />, label: 'Invoices tracked and ranked' },
            { value: <Counter to={223} suffix="d" />, label: 'Oldest invoice, still unpaid' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <div className="border-l border-white/10 pl-5">
                <p
                  className={`text-3xl font-bold tracking-tight sm:text-4xl ${
                    s.accent ? 'text-amber-400' : 'text-white'
                  }`}
                >
                  {s.value}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────── how it works */

const STEPS = [
  {
    n: '01',
    title: 'Drop in your outstanding list',
    body: 'Export from Tally, Zoho, QuickBooks or Excel. We read the column names automatically — no template to fill in, no integration to set up.',
    detail: 'Takes about 90 seconds',
  },
  {
    n: '02',
    title: 'See what you are actually owed',
    body: 'Not just the invoice total. We add the statutory interest each invoice has earned under the MSMED Act, and show the full arithmetic so your CA can check every rupee.',
    detail: 'Usually more than people expect',
  },
  {
    n: '03',
    title: 'The agent works the list',
    body: 'It decides who to chase and how hard, writes each follow-up in your voice from your address, reads the replies, handles instalment requests, and escalates on schedule.',
    detail: 'You approve; it does the rest',
  },
];

function HowItWorks() {
  return (
    <section id="how" className="border-b border-white/5">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
            How it works
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Three steps between your books and their bank transfer.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 120}>
              <SpotlightCard className="border border-white/10 bg-white/[0.02] p-7 transition-colors duration-300 hover:border-emerald-500/30">
                <span className="font-mono text-sm text-emerald-400/70">{step.n}</span>
                <h3 className="mt-4 text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{step.body}</p>
                <p className="mt-5 border-t border-white/5 pt-4 text-xs uppercase tracking-wider text-muted">
                  {step.detail}
                </p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── features */

const FEATURES = [
  {
    icon: <IconScale />,
    title: 'It knows who not to chase',
    body: 'A buyer worth 60% of your revenue is handled differently from one who owes ₹38,000 and has ignored you for seven months. Getting paid but losing the client is a failure, and the agent is built to treat it as one.',
  },
  {
    icon: <IconGavel />,
    title: 'It claims interest you never asked for',
    body: 'Compound interest with monthly rests at three times the RBI bank rate has been accruing on every late invoice. Most suppliers never claim a rupee of it because nobody told them it existed.',
  },
  {
    icon: <IconMail />,
    title: 'Letters that sound like you',
    body: 'Every message goes from your own email, in your own name, in your voice. Tone escalates gradually as an invoice ages. We are not a collections agency and we never present ourselves as one.',
  },
  {
    icon: <IconLoop />,
    title: 'It handles the reply, too',
    body: 'Buyer asks to pay in three instalments? Handled, within limits you set. Disputes a line item? Routed to you. Goes quiet? Followed up on schedule, without you having to remember.',
  },
];

function Features() {
  return (
    <section className="border-b border-white/5 bg-white/[0.015]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
            What it does
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
            An AI agent, not another reminder scheduler.
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-slate-400">
            Reminder tools blast everyone on the same timetable. That is exactly why nobody uses
            them — one wrong email to your biggest customer is a much bigger problem than an
            unpaid invoice.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <SpotlightCard className="border border-white/10 bg-[#080b10] p-7 transition-colors duration-300 hover:border-emerald-500/30">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20 transition-transform duration-300 group-hover:scale-110">
                  {f.icon}
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{f.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{f.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────── lever */

function TheLever() {
  return (
    <section id="lever" className="relative overflow-hidden border-b border-white/5">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.09),transparent)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
          <div>
            <Reveal>
              <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
                Why it actually works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                We make their accountant your ally.
              </h2>
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-7 space-y-5 text-lg leading-relaxed text-slate-400">
                <p>
                  Under Section 43B(h) of the Income Tax Act, a buyer cannot claim your unpaid
                  invoice as a tax deduction until they have actually paid you.
                </p>
                <p className="text-slate-200">
                  So not paying you costs them real money at year end.
                </p>
                <p>
                  That means you never have to threaten anyone. A calm, correct letter to their{' '}
                  <em className="text-slate-300">finance team</em> pointing out the exposure gives
                  their own accountant a reason to release your payment — one that has nothing to
                  do with being nice to you.
                </p>
                <p className="font-medium text-white">
                  That is how you get paid without a fight.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={160}>
            <div className="space-y-4">
              {[
                {
                  k: '45 days',
                  v: 'Your buyer must pay within 45 days where a written agreement exists — 15 where it does not. A longer agreed period does not hold.',
                  c: 'MSMED Act, s.15',
                },
                {
                  k: '3× bank rate',
                  v: 'Compound interest with monthly rests accrues from that date. On ₹18 lakh over five months, that is lakhs — not a rounding error.',
                  c: 'MSMED Act, s.16',
                },
                {
                  k: 'Their deduction',
                  v: 'Disallowed until payment is actually made. This is the lever the agent leads with, because it works without damaging anything.',
                  c: 'Income Tax Act, s.43B(h)',
                  hot: true,
                },
              ].map((item, i) => (
                <div
                  key={item.k}
                  className={`rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 ${
                    item.hot
                      ? 'border-emerald-500/30 bg-emerald-500/[0.05]'
                      : 'border-white/10 bg-white/[0.02]'
                  }`}
                  style={{ transitionDelay: `${i * 40}ms` }}
                >
                  <p
                    className={`text-lg font-semibold ${item.hot ? 'text-emerald-400' : 'text-white'}`}
                  >
                    {item.k}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-400">{item.v}</p>
                  <p className="mt-3 font-mono text-xs text-muted">{item.c}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────── pricing */

function Pricing() {
  return (
    <section id="pricing" className="border-b border-white/5">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">Pricing</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
            You already earned the money. Pay us out of what comes back.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {[
            {
              name: 'See the number',
              price: 'Free',
              unit: 'forever',
              body: 'Upload your outstanding list and get the whole picture — principal, statutory interest, and which buyers are worth pursuing.',
              features: [
                'Unlimited invoice analysis',
                'Statutory interest, itemised',
                'Full calculation shown',
                'No card required',
              ],
              cta: 'Start free',
            },
            {
              name: 'Pay on results',
              price: '8%',
              unit: 'of what we recover',
              body: 'The agent works your whole book continuously. You pay only when money actually lands in your account.',
              features: [
                'Everything in Free',
                'Automatic follow-up ladder',
                'Section 43B(h) letters',
                'Reply and instalment handling',
                '25% of interest recovered',
                'Nothing upfront, ever',
              ],
              cta: 'Connect your invoices',
              featured: true,
            },
            {
              name: 'Always on',
              price: '₹2,999',
              unit: 'per month',
              body: 'Higher volume, predictable cost. Flat monthly fee with a reduced 3% share on recoveries.',
              features: [
                'Everything in Pay on results',
                'Reduced 3% recovery share',
                'MSME Samadhaan filings prepared',
                'Priority support',
              ],
              cta: 'Talk to us',
            },
          ].map((p, i) => (
            <Reveal key={p.name} delay={i * 110}>
              <SpotlightCard
                lift={p.featured ? 6 : 4}
                className={`border p-7 transition-colors duration-300 ${
                  p.featured
                    ? 'border-emerald-500/40 bg-emerald-500/[0.04] shadow-2xl shadow-emerald-500/10 lg:-mt-4 lg:pb-11'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                }`}
              >
                {p.featured && (
                  <span className="mb-4 self-start rounded-full bg-emerald-400 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#05070a]">
                    Most popular
                  </span>
                )}
                <h3 className="text-sm font-medium text-slate-400">{p.name}</h3>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-bold tracking-tight text-white">{p.price}</span>
                  <span className="text-sm text-muted">{p.unit}</span>
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-slate-400">{p.body}</p>

                <ul className="mt-6 flex-1 space-y-3 text-[15px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <IconCheck featured={p.featured} />
                      <span className="text-slate-400">{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/app"
                  className={`mt-8 rounded-xl px-5 py-3 text-center text-sm font-semibold transition-all hover:scale-[1.02] active:scale-100 ${
                    p.featured
                      ? 'bg-emerald-400 text-[#05070a] shadow-lg shadow-emerald-500/25 hover:bg-emerald-300'
                      : 'border border-white/15 text-white hover:bg-white/5'
                  }`}
                >
                  {p.cta}
                </Link>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── testimonials */

function Testimonials() {
  return (
    <section className="border-b border-white/5 bg-white/[0.015]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              What suppliers tell us
            </h2>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
              Sample copy — not real customers
            </span>
          </div>
          <p className="mt-4 max-w-2xl text-muted">
            These are illustrative examples written to show the kind of feedback we are building
            for. They are not quotes from real customers, and we will not publish any until they
            are.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              quote:
                'I had ₹6 lakh sitting with one buyer for four months and I could not bring myself to send another email about it. The tax letter went out and they paid in nine days.',
              name: 'Sample — auto components supplier',
              meta: 'Pune · 14 employees',
            },
            {
              quote:
                'What sold me was that it told me to leave two of my customers alone. Every other tool I tried just wanted to spam everybody on my list.',
              name: 'Sample — packaging manufacturer',
              meta: 'Rajkot · 22 employees',
            },
            {
              quote:
                'I did not know I was owed interest at all. My CA checked the calculation, said it was right, and asked me what software I was using.',
              name: 'Sample — industrial fabrication',
              meta: 'Coimbatore · 31 employees',
            },
          ].map((t, i) => (
            <Reveal key={t.name} delay={i * 110}>
              <figure className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#080b10] p-7">
                <div className="text-3xl leading-none text-emerald-400/40">&ldquo;</div>
                <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-300">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-6 border-t border-white/5 pt-4">
                  <p className="text-sm font-medium text-slate-400">{t.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{t.meta}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── closing CTA */

function ClosingCta() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="aurora pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.13),transparent)]"
      />
      <div className="relative mx-auto max-w-3xl px-5 py-24 text-center sm:px-8 sm:py-32">
        <Reveal>
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
            Find out what you are
            <br />
            <span className="text-emerald-400">actually owed.</span>
          </h2>
        </Reveal>

        <Reveal delay={100}>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
            Ninety seconds, no card, nothing sent to anyone. Most suppliers are surprised by the
            interest figure — it has been quietly accruing the whole time.
          </p>
        </Reveal>

        <Reveal delay={180}>
          <Link
            href="/app"
            className="group mt-10 inline-block rounded-xl bg-emerald-400 px-8 py-4 text-lg font-semibold text-[#05070a] shadow-2xl shadow-emerald-500/25 transition-all hover:scale-[1.04] hover:bg-emerald-300 hover:shadow-emerald-400/40 active:scale-100"
          >
            Connect your invoices
            <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────── footer */

function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#03050799]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="max-w-sm">
            <p className="text-lg font-bold text-white">
              DUE<span className="text-emerald-400">45</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              An AI agent that helps Indian MSME suppliers collect what their buyers already owe
              them — principal and statutory interest both.
            </p>
          </div>

          <div className="flex gap-14 text-sm">
            <div>
              <p className="font-medium text-white">Product</p>
              <ul className="mt-4 space-y-2.5 text-muted">
                <li>
                  <Link href="/app" className="transition-colors hover:text-white">
                    Open the app
                  </Link>
                </li>
                <li>
                  <a href="#how" className="transition-colors hover:text-white">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="transition-colors hover:text-white">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-white">Useful links</p>
              <ul className="mt-4 space-y-2.5 text-muted">
                <li>
                  <a
                    href="https://udyamregistration.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    Udyam registration
                  </a>
                </li>
                <li>
                  <a
                    href="https://samadhaan.msme.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    MSME Samadhaan
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-12 border-t border-white/5 pt-7 text-xs leading-relaxed text-muted">
          DUE45 prepares documents for you to send from your own address. We are not a law firm,
          not a collections agency, and we do not give legal or tax advice. Interest figures are
          estimates based on the MSMED Act and the RBI bank rate you supply, and every calculation
          shows its full working so your chartered accountant can verify it. The statutory
          remedies described apply to micro and small enterprises registered under Udyam. Please
          confirm your position with a qualified professional before relying on any figure shown.
        </p>
      </div>
    </footer>
  );
}

/* ────────────────────────────────────────────────────────────── icons */

function IconCheck({ featured }: { featured?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${featured ? 'fill-emerald-400' : 'fill-slate-500'}`}
    >
      <path d="M8.1 13.6 5 10.5l-1.1 1.1 4.2 4.2 8-8L15 6.7z" />
    </svg>
  );
}

function IconScale() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-5 w-5 stroke-current" strokeWidth="1.6">
      <path d="M12 3v18M7 21h10M5 7h14M5 7 2 14h6zm14 0-3 7h6z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconGavel() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-5 w-5 stroke-current" strokeWidth="1.6">
      <path d="m14 4 6 6M17 7l-7 7M4 20h9M9.5 11.5 6 15l3 3 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-5 w-5 stroke-current" strokeWidth="1.6">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconLoop() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-5 w-5 stroke-current" strokeWidth="1.6">
      <path d="M20 11A8 8 0 0 0 6.3 6.3L4 8.5M4 13a8 8 0 0 0 13.7 4.7L20 15.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 4v4.5h4.5M20 20v-4.5h-4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
