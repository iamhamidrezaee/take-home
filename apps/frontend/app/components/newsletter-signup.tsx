'use client';

import { FormEvent, useState } from 'react';
import { subscribeNewsletter } from '@/lib/api';
import { trackLeadGenerated } from '@/lib/analytics';

interface NewsletterSignupProps {
  title?: string;
  description?: string;
  className?: string;
  source?: string;
}

export function NewsletterSignup({
  title = 'Get high-performing placements every week',
  description = 'Receive curated sponsorship opportunities and marketplace trends in one short email.',
  className = '',
  source = 'unknown',
}: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setResult(null);

    try {
      const response = await subscribeNewsletter(email.trim());
      setResult({ type: 'success', message: response.message });
      trackLeadGenerated({
        leadType: 'newsletter',
        source,
      });
      if (!response.duplicate) {
        setEmail('');
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to subscribe right now',
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={`rounded-2xl border border-[--color-border] bg-[--color-background] p-5 ${className}`}>
      <h2 className="text-lg font-semibold text-[--color-foreground]">{title}</h2>
      <p className="mt-1 text-sm text-[--color-muted]">{description}</p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          required
          className="min-h-11 flex-1 rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
        />
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-lg bg-[--color-primary] px-4 py-2 font-semibold text-white transition-colors hover:bg-[--color-primary-hover] disabled:opacity-60"
        >
          {pending ? 'Subscribing...' : 'Subscribe'}
        </button>
      </form>

      {result && (
        <p
          role="status"
          className={`mt-3 text-sm ${result.type === 'success' ? 'text-[--color-success-text]' : 'text-[--color-error-text]'}`}
        >
          {result.message}
        </p>
      )}
    </section>
  );
}
