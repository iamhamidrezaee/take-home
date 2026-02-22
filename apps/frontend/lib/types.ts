// Core types matching the Prisma schema

export type UserRole = 'sponsor' | 'publisher';

export type CampaignStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'COMPLETED'
  | 'CANCELLED';

export type AdSlotType = 'DISPLAY' | 'VIDEO' | 'NATIVE' | 'NEWSLETTER' | 'PODCAST';
export type AdSlotSort = 'price_desc' | 'price_asc' | 'newest' | 'most_placements';

export type PlacementStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'COMPLETED'
  | 'REJECTED';

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  cpmRate?: number;
  cpcRate?: number;
  startDate: string;
  endDate: string;
  targetCategories?: string[];
  targetRegions?: string[];
  status: CampaignStatus;
  sponsorId: string;
  createdAt?: string;
  updatedAt?: string;
  sponsor?: { id: string; name: string; logo?: string };
  _count?: { creatives: number; placements: number };
}

export interface AdSlot {
  id: string;
  name: string;
  description?: string;
  type: AdSlotType;
  position?: string;
  width?: number;
  height?: number;
  basePrice: number;
  cpmFloor?: number;
  isAvailable: boolean;
  publisherId: string;
  createdAt?: string;
  updatedAt?: string;
  publisher?: {
    id: string;
    name: string;
    category?: string;
    monthlyViews?: number;
    subscriberCount?: number;
    website?: string;
    bio?: string;
    isVerified?: boolean;
  };
  _count?: { placements: number };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface Placement {
  id: string;
  impressions: number;
  clicks: number;
  conversions?: number;
  agreedPrice?: number;
  pricingModel?: string;
  startDate?: string;
  endDate?: string;
  status: PlacementStatus;
  campaignId: string;
  creativeId?: string;
  adSlotId: string;
  publisherId?: string;
  campaign?: { id: string; name: string; status?: string };
  creative?: { id: string; name: string; type?: string };
  adSlot?: { id: string; name: string; type?: string };
  publisher?: { id: string; name: string };
}

/** Return type for Next.js Server Actions that mutate data. */
export interface ActionState {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface DashboardStats {
  sponsors: number;
  publishers: number;
  activeCampaigns: number;
  totalPlacements: number;
  metrics: {
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    avgCtr: number | string;
  };
}
