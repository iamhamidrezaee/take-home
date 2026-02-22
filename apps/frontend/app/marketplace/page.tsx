import type { Metadata } from 'next';
import { AdSlotGrid } from './components/ad-slot-grid';
import { NewsletterSignup } from '@/app/components/newsletter-signup';

export const metadata: Metadata = {
  title: 'Marketplace',
  description:
    'Browse verified sponsorship placements, compare audience context, and book or request custom quote terms.',
  openGraph: {
    title: 'Anvara Marketplace',
    description:
      'Compare verified ad slots, evaluate audience fit, and move from discovery to booking quickly.',
    url: '/marketplace',
    type: 'website',
  },
  alternates: {
    canonical: '/marketplace',
  },
};

export default function MarketplacePage() {
  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[--color-border] bg-[--color-background] p-6">
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
        <p className="mt-2 max-w-2xl text-[--color-muted]">
          Compare verified publisher inventory, audience fit, and monthly rates before you request
          placement. Listings are ranked to help you find high-intent opportunities quickly.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[--color-muted]">
          <span className="rounded-full bg-[--color-surface] px-3 py-1">Verified publishers</span>
          <span className="rounded-full bg-[--color-surface] px-3 py-1">Transparent monthly pricing</span>
          <span className="rounded-full bg-[--color-surface] px-3 py-1">Quote option for custom needs</span>
        </div>
      </div>

      <AdSlotGrid />

      <NewsletterSignup source="marketplace_page" />
    </div>
  );
}
