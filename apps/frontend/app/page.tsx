import type { Metadata } from 'next';
import Link from 'next/link';
import { NewsletterSignup } from './components/newsletter-signup';

export const metadata: Metadata = {
  title: 'Sponsorship Marketplace for Growth Teams',
  description:
    'Anvara helps sponsors discover high-fit publisher inventory and launch measurable sponsorship campaigns faster.',
  openGraph: {
    title: 'Anvara Sponsorship Marketplace',
    description:
      'Discover verified publisher placements, compare pricing, and launch campaigns with confidence.',
    url: '/',
    type: 'website',
  },
  alternates: {
    canonical: '/',
  },
};

const sponsorBenefits = [
  {
    title: 'Find relevant inventory faster',
    description:
      'Search by format, audience profile, and availability to focus on placements that match your goals.',
  },
  {
    title: 'Launch with less uncertainty',
    description:
      'Review publisher context, traffic signals, and clear pricing before committing campaign budget.',
  },
  {
    title: 'Book now or request a quote',
    description:
      'Choose instant booking when scope is clear, or request custom terms for larger sponsorship packages.',
  },
];

const publisherBenefits = [
  {
    title: 'Monetize trusted audience reach',
    description:
      'Publish your inventory once and connect with active sponsors looking for aligned placements.',
  },
  {
    title: 'Control pricing and availability',
    description:
      'Set monthly rates, adjust availability, and manage requests from a single role-based dashboard.',
  },
  {
    title: 'Improve yield over time',
    description:
      'Use demand signals and request patterns to prioritize high-value opportunities.',
  },
];

const steps = [
  {
    title: 'Discover placements',
    description:
      'Sponsors browse verified publisher inventory, compare formats, and shortlist high-fit options.',
  },
  {
    title: 'Align on campaign details',
    description:
      'Teams either book directly or request a quote when custom terms, bundles, or timelines are needed.',
  },
  {
    title: 'Launch and iterate',
    description:
      'Campaigns go live with transparent context, helping both sides improve decisions over time.',
  },
];

export default function Home() {
  return (
    <div className="space-y-10 pb-8">
      <section className="rounded-2xl border border-[--color-border] bg-[--color-background] p-8 md:p-10">
        <p className="inline-flex rounded-full bg-[--color-badge-indigo-bg] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[--color-badge-indigo-text]">
          Built for sponsors and publishers
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
          Launch sponsorship campaigns with less friction and better fit.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[--color-muted] md:text-lg">
          Anvara is a sponsorship marketplace where growth teams discover publisher inventory,
          evaluate opportunity quality, and move from browsing to booking with confidence.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/marketplace"
            className="min-h-11 rounded-lg bg-[--color-primary] px-5 py-3 font-semibold text-white transition-colors hover:bg-[--color-primary-hover]"
          >
            Explore marketplace
          </Link>
          <Link
            href="/login"
            className="min-h-11 rounded-lg border border-[--color-border] px-5 py-3 font-semibold text-[--color-foreground] hover:bg-[--color-surface-hover]"
          >
            Sign in to dashboard
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[--color-border] bg-[--color-background] p-5">
          <p className="text-sm text-[--color-muted]">Marketplace focus</p>
          <p className="mt-1 text-2xl font-semibold">High-intent sponsorship inventory</p>
        </article>
        <article className="rounded-xl border border-[--color-border] bg-[--color-background] p-5">
          <p className="text-sm text-[--color-muted]">Decision model</p>
          <p className="mt-1 text-2xl font-semibold">Book instantly or request quote</p>
        </article>
        <article className="rounded-xl border border-[--color-border] bg-[--color-background] p-5">
          <p className="text-sm text-[--color-muted]">Workflow</p>
          <p className="mt-1 text-2xl font-semibold">From discovery to launch in one flow</p>
        </article>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[--color-border] bg-[--color-background] p-6">
          <h2 className="text-2xl font-bold">For sponsors</h2>
          <ul className="mt-4 space-y-3">
            {sponsorBenefits.map((item) => (
              <li key={item.title} className="rounded-lg bg-[--color-surface] p-4">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-[--color-muted]">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[--color-border] bg-[--color-background] p-6">
          <h2 className="text-2xl font-bold">For publishers</h2>
          <ul className="mt-4 space-y-3">
            {publisherBenefits.map((item) => (
              <li key={item.title} className="rounded-lg bg-[--color-surface] p-4">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-[--color-muted]">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-[--color-border] bg-[--color-background] p-6">
        <h2 className="text-2xl font-bold">How it works</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <article key={step.title} className="rounded-lg bg-[--color-surface] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[--color-muted]">
                Step {index + 1}
              </p>
              <h3 className="mt-1 font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-[--color-muted]">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[--color-border] bg-[--color-background] p-6">
        <h2 className="text-2xl font-bold">Ready to find your next placement?</h2>
        <p className="mt-2 text-[--color-muted]">
          Start with the marketplace to compare inventory, then move to booking or quote requests
          based on your campaign complexity.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/marketplace"
            className="min-h-11 rounded-lg bg-[--color-primary] px-5 py-3 font-semibold text-white hover:bg-[--color-primary-hover]"
          >
            Browse marketplace
          </Link>
          <Link
            href="/login"
            className="min-h-11 rounded-lg border border-[--color-border] px-5 py-3 font-semibold text-[--color-foreground] hover:bg-[--color-surface-hover]"
          >
            Open dashboard
          </Link>
        </div>
      </section>

      <NewsletterSignup className="border-dashed" source="home_page" />
    </div>
  );
}
