'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { getAdSlot, requestQuote } from '@/lib/api';
import type { AdSlot } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { authClient } from '@/auth-client';
import {
  trackBookingCompleted,
  trackBookingStarted,
  trackExperimentExposure,
  trackLeadGenerated,
  trackPlacementViewed,
} from '@/lib/analytics';
import {
  DETAIL_PRIMARY_CTA_EXPERIMENT,
  getDetailPrimaryCtaVariant,
  type DetailPrimaryCtaVariant,
} from '@/lib/ab-test';

interface User {
  id: string;
  name: string;
  email: string;
}

interface RoleInfo {
  role: 'sponsor' | 'publisher' | null;
  sponsorId?: string;
  publisherId?: string;
  name?: string;
}

const typeColors: Record<string, string> = {
  DISPLAY: 'bg-[--color-badge-blue-bg] text-[--color-badge-blue-text]',
  VIDEO: 'bg-[--color-badge-red-bg] text-[--color-badge-red-text]',
  NATIVE: 'bg-[--color-badge-teal-bg] text-[--color-badge-teal-text]',
  NEWSLETTER: 'bg-[--color-badge-purple-bg] text-[--color-badge-purple-text]',
  PODCAST: 'bg-[--color-badge-orange-bg] text-[--color-badge-orange-text]',
};

interface Props {
  id: string;
}

export function AdSlotDetail({ id }: Props) {
  const [adSlot, setAdSlot] = useState<AdSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [roleInfo, setRoleInfo] = useState<RoleInfo | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [booking, setBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [ctaVariant, setCtaVariant] = useState<DetailPrimaryCtaVariant>('control');
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteResult, setQuoteResult] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [quoteForm, setQuoteForm] = useState({
    companyName: '',
    email: '',
    phone: '',
    budget: '',
    timeline: '',
    message: '',
  });
  const trackedSlotId = useRef<string | null>(null);

  useEffect(() => {
    const assignedVariant = getDetailPrimaryCtaVariant();
    setCtaVariant(assignedVariant);
    trackExperimentExposure(DETAIL_PRIMARY_CTA_EXPERIMENT, assignedVariant);
  }, []);

  useEffect(() => {
    // Fetch ad slot
    getAdSlot(id)
      .then(setAdSlot)
      .catch(() => setError('Failed to load ad slot details'))
      .finally(() => setLoading(false));

    // Check user session and fetch role
    authClient
      .getSession()
      .then(({ data }) => {
        if (data?.user) {
          const sessionUser = data.user as User;
          setUser(sessionUser);

          // Fetch role info from backend
          fetch(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291'}/api/auth/role/${sessionUser.id}`
          )
            .then((res) => res.json())
            .then((data) => setRoleInfo(data))
            .catch(() => setRoleInfo(null))
            .finally(() => setRoleLoading(false));
        } else {
          setRoleLoading(false);
        }
      })
      .catch(() => setRoleLoading(false));
  }, [id]);

  useEffect(() => {
    if (!quoteForm.companyName && (roleInfo?.name || user?.name)) {
      setQuoteForm((current) => ({
        ...current,
        companyName: roleInfo?.name || user?.name || current.companyName,
      }));
    }

    if (!quoteForm.email && user?.email) {
      setQuoteForm((current) => ({ ...current, email: user.email }));
    }
  }, [quoteForm.companyName, quoteForm.email, roleInfo?.name, user?.email, user?.name]);

  useEffect(() => {
    if (!adSlot || trackedSlotId.current === adSlot.id) return;
    trackedSlotId.current = adSlot.id;
    trackPlacementViewed(adSlot);
  }, [adSlot]);

  const handleBooking = async () => {
    if (!roleInfo?.sponsorId || !adSlot) return;

    setBooking(true);
    setBookingError(null);
    trackBookingStarted(adSlot, ctaVariant);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291'}/api/ad-slots/${adSlot.id}/book`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sponsorId: roleInfo.sponsorId,
            message: message || undefined,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to book placement');
      }

      setBookingSuccess(true);
      setAdSlot({ ...adSlot, isAvailable: false });
      trackBookingCompleted(adSlot, ctaVariant);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Failed to book placement');
    } finally {
      setBooking(false);
    }
  };

  const handleUnbook = async () => {
    if (!adSlot) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291'}/api/ad-slots/${adSlot.id}/unbook`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to reset booking');
      }

      setBookingSuccess(false);
      setAdSlot({ ...adSlot, isAvailable: true });
      setMessage('');
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Failed to reset booking');
    }
  };

  const publisherMetrics = useMemo(() => {
    if (!adSlot?.publisher) return null;
    return [
      {
        label: 'Monthly views',
        value:
          adSlot.publisher.monthlyViews && adSlot.publisher.monthlyViews > 0
            ? adSlot.publisher.monthlyViews.toLocaleString()
            : '—',
      },
      {
        label: 'Subscribers',
        value:
          adSlot.publisher.subscriberCount && adSlot.publisher.subscriberCount > 0
            ? adSlot.publisher.subscriberCount.toLocaleString()
            : '—',
      },
      {
        label: 'Category',
        value: adSlot.publisher.category || 'General',
      },
    ];
  }, [adSlot?.publisher]);

  const bookingHeading = ctaVariant === 'value_first' ? 'Secure audience fit first' : 'Book instantly';
  const bookingDescription =
    ctaVariant === 'value_first'
      ? 'Start with a placement request so the publisher can validate campaign fit quickly.'
      : 'Reserve this placement now if your campaign requirements are clear.';
  const bookingSupportCopy =
    ctaVariant === 'value_first'
      ? 'Prefer fixed terms? You can still request a custom quote for bundled inventory or billing needs.'
      : 'Need custom terms, bundled inventory, or enterprise billing? Use "Request a quote."';
  const bookingButtonLabel =
    ctaVariant === 'value_first' ? 'Start placement request' : 'Book this placement now';

  async function handleQuoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuoteSubmitting(true);
    setQuoteResult(null);

    try {
      const response = await requestQuote({
        adSlotId: adSlot?.id,
        companyName: quoteForm.companyName.trim(),
        email: quoteForm.email.trim(),
        phone: quoteForm.phone.trim() || undefined,
        budget: quoteForm.budget.trim() || undefined,
        timeline: quoteForm.timeline.trim() || undefined,
        message: quoteForm.message.trim(),
      });

      setQuoteResult({ type: 'success', message: response.message });
      setQuoteForm((current) => ({
        ...current,
        message: '',
      }));
      trackLeadGenerated({
        leadType: 'quote',
        source: 'ad_slot_detail',
        adSlotId: adSlot?.id,
        variant: ctaVariant,
      });
    } catch (error) {
      setQuoteResult({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to submit quote request',
      });
    } finally {
      setQuoteSubmitting(false);
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-[--color-muted]">Loading placement details...</div>;
  }

  if (error || !adSlot) {
    return (
      <div className="space-y-4">
        <Link href="/marketplace" className="text-[--color-primary] hover:underline">
          ← Back to Marketplace
        </Link>
        <div className="rounded border border-[--color-error-border] bg-[--color-error-bg] p-4 text-[--color-error-text]">
          {error || 'Ad slot not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/marketplace" className="text-[--color-primary] hover:underline">
        ← Back to Marketplace
      </Link>

      <div className="rounded-lg border border-[--color-border] p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{adSlot.name}</h1>
            {adSlot.publisher && (
              <p className="text-[--color-muted]">
                by {adSlot.publisher.name}
                {adSlot.publisher.isVerified && (
                  <span className="ml-2 rounded bg-[--color-badge-green-bg] px-2 py-0.5 text-xs font-medium text-[--color-badge-green-text]">
                    Verified publisher
                  </span>
                )}
                {adSlot.publisher.website && (
                  <>
                    {' '}
                    ·{' '}
                    <a
                      href={adSlot.publisher.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[--color-primary] hover:underline"
                    >
                      {adSlot.publisher.website}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
          <span className={`rounded px-3 py-1 text-sm ${typeColors[adSlot.type] || 'bg-[--color-surface] text-[--color-foreground]'}`}>
            {adSlot.type}
          </span>
        </div>

        {adSlot.description && <p className="mb-6 text-[--color-muted]">{adSlot.description}</p>}

        {publisherMetrics && (
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            {publisherMetrics.map((metric) => (
              <div key={metric.label} className="rounded-lg bg-[--color-surface] p-3">
                <p className="text-lg font-semibold">{metric.value}</p>
                <p className="text-xs text-[--color-muted]">{metric.label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[--color-border] pt-4">
          <div>
            <span
              className={`text-sm font-medium ${adSlot.isAvailable ? 'text-[--color-badge-green-text]' : 'text-[--color-muted]'}`}
            >
              {adSlot.isAvailable ? '● Available' : '○ Currently Booked'}
            </span>
            {!adSlot.isAvailable && !bookingSuccess && (
              <button
                onClick={handleUnbook}
                className="ml-3 text-sm text-[--color-primary] underline hover:opacity-80"
              >
                Reset listing
              </button>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[--color-primary]">
              {formatPrice(Number(adSlot.basePrice))}
            </p>
            <p className="text-sm text-[--color-muted]">per month</p>
          </div>
        </div>

        {adSlot.isAvailable && !bookingSuccess && (
          <div className="mt-6 grid gap-4 border-t border-[--color-border] pt-6 lg:grid-cols-2">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">{bookingHeading}</h2>
              <p className="text-sm text-[--color-muted]">{bookingDescription}</p>
              <p className="text-xs text-[--color-muted]">{bookingSupportCopy}</p>
            </div>

            {roleLoading ? (
              <div className="py-4 text-center text-[--color-muted]">Checking account permissions...</div>
            ) : roleInfo?.role === 'sponsor' && roleInfo?.sponsorId ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-[--color-muted]">
                    Your Company
                  </label>
                  <p className="text-[--color-foreground]">{roleInfo.name || user?.name}</p>
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="mb-1 block text-sm font-medium text-[--color-muted]"
                  >
                    Message to Publisher (optional)
                  </label>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell the publisher about your campaign goals..."
                    className="w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
                    rows={3}
                  />
                </div>
                {bookingError && <p className="text-sm text-[--color-error-text]">{bookingError}</p>}
                <button
                  onClick={handleBooking}
                  disabled={booking}
                  className="w-full rounded-lg bg-[--color-primary] px-4 py-3 font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
                >
                  {booking ? 'Booking...' : bookingButtonLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuoteForm((current) => !current)}
                  className="w-full rounded-lg border border-[--color-border] px-4 py-3 text-sm font-medium text-[--color-foreground] hover:bg-[--color-surface-hover]"
                >
                  {showQuoteForm ? 'Hide quote form' : 'Need custom terms? Request a quote'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  disabled
                  className="w-full cursor-not-allowed rounded-lg bg-[--color-surface] px-4 py-3 font-semibold text-[--color-muted] opacity-60"
                >
                  {bookingButtonLabel}
                </button>
                <p className="mt-2 text-center text-sm text-[--color-muted]">
                  {user
                    ? 'Only sponsors can request placements'
                    : 'Log in as a sponsor to request this placement'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowQuoteForm((current) => !current)}
                  className="w-full rounded-lg border border-[--color-border] px-4 py-3 text-sm font-medium text-[--color-foreground] hover:bg-[--color-surface-hover]"
                >
                  {showQuoteForm ? 'Hide quote form' : 'Not ready to book? Request a quote'}
                </button>
              </div>
            )}
          </div>
        )}

        {!adSlot.isAvailable && !bookingSuccess && (
          <div className="mt-6 rounded-lg border border-[--color-border] bg-[--color-surface] p-4">
            <p className="font-medium text-[--color-foreground]">This placement is currently booked.</p>
            <p className="mt-1 text-sm text-[--color-muted]">
              Request a quote to explore alternatives or join the waitlist for the next opening.
            </p>
            <button
              type="button"
              onClick={() => setShowQuoteForm((current) => !current)}
              className="mt-3 rounded-lg border border-[--color-border] bg-[--color-background] px-4 py-2 text-sm font-medium text-[--color-foreground] hover:bg-[--color-surface-hover]"
            >
              {showQuoteForm ? 'Hide quote form' : 'Request a quote'}
            </button>
          </div>
        )}

        {showQuoteForm && (
          <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4 border-t border-[--color-border] pt-6">
            <h3 className="text-lg font-semibold">Request a custom quote</h3>
            <p className="text-sm text-[--color-muted]">
              Tell us your goals and constraints. We typically respond within 1-2 business days.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-companyName" className="mb-1 block text-sm font-medium text-[--color-muted]">
                  Company name
                </label>
                <input
                  id="quote-companyName"
                  value={quoteForm.companyName}
                  onChange={(event) =>
                    setQuoteForm((current) => ({ ...current, companyName: event.target.value }))
                  }
                  required
                  className="min-h-11 w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
                />
              </div>
              <div>
                <label htmlFor="quote-email" className="mb-1 block text-sm font-medium text-[--color-muted]">
                  Contact email
                </label>
                <input
                  id="quote-email"
                  type="email"
                  value={quoteForm.email}
                  onChange={(event) =>
                    setQuoteForm((current) => ({ ...current, email: event.target.value }))
                  }
                  required
                  className="min-h-11 w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="quote-phone" className="mb-1 block text-sm font-medium text-[--color-muted]">
                  Phone (optional)
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  value={quoteForm.phone}
                  onChange={(event) =>
                    setQuoteForm((current) => ({ ...current, phone: event.target.value }))
                  }
                  className="min-h-11 w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
                />
              </div>
              <div>
                <label htmlFor="quote-budget" className="mb-1 block text-sm font-medium text-[--color-muted]">
                  Budget range
                </label>
                <input
                  id="quote-budget"
                  value={quoteForm.budget}
                  onChange={(event) =>
                    setQuoteForm((current) => ({ ...current, budget: event.target.value }))
                  }
                  placeholder="e.g. $5k-$10k"
                  className="min-h-11 w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
                />
              </div>
              <div>
                <label htmlFor="quote-timeline" className="mb-1 block text-sm font-medium text-[--color-muted]">
                  Timeline
                </label>
                <input
                  id="quote-timeline"
                  value={quoteForm.timeline}
                  onChange={(event) =>
                    setQuoteForm((current) => ({ ...current, timeline: event.target.value }))
                  }
                  placeholder="e.g. Next month"
                  className="min-h-11 w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="quote-message" className="mb-1 block text-sm font-medium text-[--color-muted]">
                Campaign brief
              </label>
              <textarea
                id="quote-message"
                value={quoteForm.message}
                onChange={(event) =>
                  setQuoteForm((current) => ({ ...current, message: event.target.value }))
                }
                required
                minLength={12}
                rows={4}
                placeholder="Share your audience, goals, placement preferences, and any must-have requirements."
                className="w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
              />
            </div>

            {quoteResult && (
              <p
                role="status"
                className={`text-sm ${quoteResult.type === 'success' ? 'text-[--color-success-text]' : 'text-[--color-error-text]'}`}
              >
                {quoteResult.message}
              </p>
            )}

            <button
              type="submit"
              disabled={quoteSubmitting}
              className="min-h-11 w-full rounded-lg bg-[--color-primary] px-4 py-3 font-semibold text-white hover:bg-[--color-primary-hover] disabled:opacity-50"
            >
              {quoteSubmitting ? 'Sending request...' : 'Submit quote request'}
            </button>
          </form>
        )}

        {bookingSuccess && (
          <div className="mt-6 rounded-lg border border-[--color-success-border] bg-[--color-success-bg] p-4">
            <h3 className="font-semibold text-[--color-success-text]">Placement Booked!</h3>
            <p className="mt-1 text-sm text-[--color-success-text]">
              Your request has been submitted. The publisher will be in touch soon.
            </p>
            <button
              onClick={handleUnbook}
              className="mt-3 text-sm text-[--color-success-text] underline hover:opacity-80"
            >
              Remove Booking (reset for testing)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
