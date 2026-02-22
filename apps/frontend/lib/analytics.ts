import type { AdSlot } from './types';

export type AnalyticsEventName =
  | 'view_item_list'
  | 'select_item'
  | 'view_item'
  | 'begin_checkout'
  | 'purchase'
  | 'generate_lead'
  | 'sign_up'
  | 'ab_exposure';

export interface GtagItem {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_brand?: string;
  item_list_name?: string;
  item_list_id?: string;
  price?: number;
  index?: number;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function canTrack(): boolean {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
}

function trackEvent(eventName: AnalyticsEventName, params: Record<string, unknown>) {
  if (!canTrack()) return;
  window.gtag?.('event', eventName, params);
}

function toItem(slot: AdSlot, extras?: Partial<GtagItem>): GtagItem {
  return {
    item_id: slot.id,
    item_name: slot.name,
    item_category: slot.type,
    item_brand: slot.publisher?.name,
    price: Number(slot.basePrice),
    ...extras,
  };
}

export function trackMarketplaceListViewed(slots: AdSlot[], listId = 'marketplace_results') {
  if (slots.length === 0) return;

  trackEvent('view_item_list', {
    item_list_id: listId,
    item_list_name: 'Marketplace Results',
    items: slots.slice(0, 20).map((slot, index) =>
      toItem(slot, {
        item_list_id: listId,
        item_list_name: 'Marketplace Results',
        index,
      }),
    ),
  });
}

export function trackPlacementSelected(slot: AdSlot, context: { listId: string; index: number }) {
  trackEvent('select_item', {
    item_list_id: context.listId,
    item_list_name: 'Marketplace Results',
    items: [toItem(slot, { index: context.index, item_list_id: context.listId })],
  });
}

export function trackPlacementViewed(slot: AdSlot) {
  trackEvent('view_item', {
    currency: 'USD',
    value: Number(slot.basePrice),
    items: [toItem(slot)],
  });
}

export function trackBookingStarted(slot: AdSlot, variant: string) {
  trackEvent('begin_checkout', {
    currency: 'USD',
    value: Number(slot.basePrice),
    experiment_name: 'detail_primary_cta',
    experiment_variant: variant,
    items: [toItem(slot)],
  });
}

export function trackBookingCompleted(slot: AdSlot, variant: string) {
  trackEvent('purchase', {
    transaction_id: `booking_${slot.id}_${Date.now()}`,
    currency: 'USD',
    value: Number(slot.basePrice),
    experiment_name: 'detail_primary_cta',
    experiment_variant: variant,
    items: [toItem(slot)],
  });
}

export function trackLeadGenerated(params: {
  leadType: 'newsletter' | 'quote';
  source: string;
  adSlotId?: string;
  variant?: string;
}) {
  trackEvent('generate_lead', {
    lead_type: params.leadType,
    lead_source: params.source,
    ad_slot_id: params.adSlotId,
    experiment_variant: params.variant,
  });
}

export function trackSignup(role?: string) {
  trackEvent('sign_up', {
    method: 'better-auth',
    user_role: role ?? 'unknown',
  });
}

export function trackExperimentExposure(experimentName: string, variant: string) {
  if (typeof window === 'undefined') return;

  const storageKey = `ab_exposure:${experimentName}:${variant}`;
  if (window.sessionStorage.getItem(storageKey)) return;

  window.sessionStorage.setItem(storageKey, 'true');
  trackEvent('ab_exposure', {
    experiment_name: experimentName,
    experiment_variant: variant,
  });
}
