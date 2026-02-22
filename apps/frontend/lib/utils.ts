// Frontend utility functions

/** Format a numeric price as a USD currency string. */
export function formatPrice(price: number, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

/** Return a debounced version of `fn` that delays invocation by `delay` ms. */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/** Parse a URL query string into a key-value record. */
export function parseQueryString(queryString: string): Record<string, string> {
  const params: Record<string, string> = {};
  const searchParams = new URLSearchParams(queryString);

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  return params;
}

/** Whether we're running in a browser environment. */
export const isClient = typeof window !== 'undefined';

/** Truncate text to `maxLength` characters, appending an ellipsis if needed. */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/** Merge CSS class names, filtering out falsy values. */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Async sleep utility for testing/debugging. */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Deep clone an object via JSON round-trip (no circular refs, Date, or Function support). */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/** Logger that only outputs in development, prefixed with [App]. */
export const logger = {
  log: (...args: unknown[]) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[App]', ...args);
    }
  },
  error: (...args: unknown[]) => {
    console.error('[App Error]', ...args);
  },
  warn: (...args: unknown[]) => {
    console.warn('[App Warning]', ...args);
  },
};

/** Format a date as a human-friendly relative string (e.g. "2 days ago"). */
export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  if (isNaN(then.getTime())) return 'Invalid date';

  const diff = now.getTime() - then.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return then.toLocaleDateString();
}
