import type {
  Campaign,
  AdSlot,
  Placement,
  DashboardStats,
  AdSlotSort,
  AdSlotType,
  PaginatedResponse,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

/** Generic fetch wrapper that handles JSON parsing and error extraction. */
export async function api<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    credentials: 'include',
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || 'API request failed');
  }

  // 204 No Content has no body
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Campaigns
// ---------------------------------------------------------------------------
export const getCampaigns = (sponsorId?: string): Promise<Campaign[]> =>
  api<Campaign[]>(sponsorId ? `/api/campaigns?sponsorId=${sponsorId}` : '/api/campaigns');

export const getCampaign = (id: string): Promise<Campaign> =>
  api<Campaign>(`/api/campaigns/${id}`);

export const createCampaign = (
  data: Omit<Campaign, 'id' | 'spent' | 'createdAt' | 'updatedAt'>,
): Promise<Campaign> =>
  api<Campaign>('/api/campaigns', { method: 'POST', body: JSON.stringify(data) });

export const updateCampaign = (id: string, data: Partial<Campaign>): Promise<Campaign> =>
  api<Campaign>(`/api/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteCampaign = (id: string): Promise<void> =>
  api<void>(`/api/campaigns/${id}`, { method: 'DELETE' });

// ---------------------------------------------------------------------------
// Ad Slots
// ---------------------------------------------------------------------------
export const getAdSlots = (publisherId?: string): Promise<AdSlot[]> =>
  api<AdSlot[]>(publisherId ? `/api/ad-slots?publisherId=${publisherId}` : '/api/ad-slots');

export const getAdSlot = (id: string): Promise<AdSlot> =>
  api<AdSlot>(`/api/ad-slots/${id}`);

export interface MarketplaceAdSlotQuery {
  search?: string;
  type?: AdSlotType;
  category?: string;
  availableOnly?: boolean;
  sort?: AdSlotSort;
  page?: number;
  limit?: number;
}

export function getMarketplaceAdSlots(
  query: MarketplaceAdSlotQuery,
): Promise<PaginatedResponse<AdSlot>> {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.type) params.set('type', query.type);
  if (query.category) params.set('category', query.category);
  if (query.availableOnly) params.set('available', 'true');
  if (query.sort) params.set('sort', query.sort);
  params.set('page', String(query.page ?? 1));
  params.set('limit', String(query.limit ?? 12));

  return api<PaginatedResponse<AdSlot>>(`/api/ad-slots?${params.toString()}`);
}

export const createAdSlot = (
  data: Omit<AdSlot, 'id' | 'isAvailable' | 'createdAt' | 'updatedAt'>,
): Promise<AdSlot> =>
  api<AdSlot>('/api/ad-slots', { method: 'POST', body: JSON.stringify(data) });

export const updateAdSlot = (id: string, data: Partial<AdSlot>): Promise<AdSlot> =>
  api<AdSlot>(`/api/ad-slots/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteAdSlot = (id: string): Promise<void> =>
  api<void>(`/api/ad-slots/${id}`, { method: 'DELETE' });

// ---------------------------------------------------------------------------
// Placements
// ---------------------------------------------------------------------------
export const getPlacements = (): Promise<Placement[]> => api<Placement[]>('/api/placements');

export const createPlacement = (
  data: Omit<Placement, 'id' | 'impressions' | 'clicks' | 'conversions'>,
): Promise<Placement> =>
  api<Placement>('/api/placements', { method: 'POST', body: JSON.stringify(data) });

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
export const getStats = (): Promise<DashboardStats> => api<DashboardStats>('/api/dashboard/stats');

// ---------------------------------------------------------------------------
// Lead Capture
// ---------------------------------------------------------------------------
export interface NewsletterResponse {
  success: boolean;
  duplicate?: boolean;
  message: string;
}

export interface QuoteRequestPayload {
  adSlotId?: string;
  companyName: string;
  email: string;
  phone?: string;
  budget?: string;
  timeline?: string;
  message: string;
}

export interface QuoteRequestResponse {
  success: boolean;
  duplicate?: boolean;
  quoteId?: string;
  message: string;
}

export const subscribeNewsletter = (email: string): Promise<NewsletterResponse> =>
  api<NewsletterResponse>('/api/newsletter/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

export const requestQuote = (payload: QuoteRequestPayload): Promise<QuoteRequestResponse> =>
  api<QuoteRequestResponse>('/api/quotes/request', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
