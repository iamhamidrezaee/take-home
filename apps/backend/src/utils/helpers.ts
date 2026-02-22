// Utility helpers for the API

/** Safely extract a string from a route/query param that may be string, string[], or undefined. */
export function getParam(param: unknown): string {
  if (typeof param === 'string') return param;
  if (Array.isArray(param) && typeof param[0] === 'string') return param[0];
  return '';
}

/** Format a numeric amount as a currency string (defaults to USD). */
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/** Calculate the percentage change between two numeric values. */
export function calculatePercentChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return newValue > 0 ? 100 : 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

/** Parse `page` and `limit` from query params, returning offset-based pagination values. */
export function parsePagination(query: { page?: string; limit?: string }): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = parseInt(query.page ?? '') || 1;
  const limit = parseInt(query.limit ?? '') || 10;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

/** Validate that a string looks like a well-formed email address. */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/** Build a Prisma-compatible filter object from query params, keeping only allowed fields. */
export const buildFilters = (
  query: Record<string, string | undefined>,
  allowedFields: string[],
): Record<string, string> => {
  const filters: Record<string, string> = {};

  for (const field of allowedFields) {
    if (query[field] !== undefined) {
      filters[field] = query[field];
    }
  }

  return filters;
};

/** Clamp a numeric value between min and max (inclusive). */
export function clampValue(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Format a date value for display; returns 'Invalid date' for unparseable input. */
export function formatDate(date: string | Date): string {
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return 'Invalid date';
  return parsed.toLocaleDateString();
}
