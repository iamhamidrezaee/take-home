'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { getMarketplaceAdSlots } from '@/lib/api';
import type { AdSlot, AdSlotSort, AdSlotType } from '@/lib/types';
import { trackMarketplaceListViewed, trackPlacementSelected } from '@/lib/analytics';
import { formatPrice } from '@/lib/utils';

const PAGE_SIZE = 9;

const typeColors: Record<AdSlotType, string> = {
  DISPLAY: 'bg-[--color-badge-blue-bg] text-[--color-badge-blue-text]',
  VIDEO: 'bg-[--color-badge-red-bg] text-[--color-badge-red-text]',
  NATIVE: 'bg-[--color-badge-teal-bg] text-[--color-badge-teal-text]',
  NEWSLETTER: 'bg-[--color-badge-purple-bg] text-[--color-badge-purple-text]',
  PODCAST: 'bg-[--color-badge-orange-bg] text-[--color-badge-orange-text]',
};

const typeOptions: Array<{ value: 'ALL' | AdSlotType; label: string }> = [
  { value: 'ALL', label: 'All formats' },
  { value: 'DISPLAY', label: 'Display' },
  { value: 'VIDEO', label: 'Video' },
  { value: 'NATIVE', label: 'Native' },
  { value: 'NEWSLETTER', label: 'Newsletter' },
  { value: 'PODCAST', label: 'Podcast' },
];

const sortOptions: Array<{ value: AdSlotSort; label: string }> = [
  { value: 'price_desc', label: 'Price: High to low' },
  { value: 'price_asc', label: 'Price: Low to high' },
  { value: 'newest', label: 'Newest listings' },
  { value: 'most_placements', label: 'Most booked' },
];

interface MarketplaceMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

function formatAudience(value?: number): string {
  if (!value || value <= 0) return '—';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return `${value}`;
}

export function AdSlotGrid() {
  const [adSlots, setAdSlots] = useState<AdSlot[]>([]);
  const [meta, setMeta] = useState<MarketplaceMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'ALL' | AdSlotType>('ALL');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<AdSlotSort>('price_desc');
  const [page, setPage] = useState(1);
  const listId = useMemo(
    () =>
      [
        'marketplace',
        selectedType.toLowerCase(),
        selectedCategory || 'all',
        availableOnly ? 'available' : 'all',
        sort,
        searchQuery || 'no-search',
      ].join(':'),
    [availableOnly, searchQuery, selectedCategory, selectedType, sort],
  );

  useEffect(() => {
    const debounceId = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);

    return () => clearTimeout(debounceId);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const kickoffTimer = window.setTimeout(() => {
      if (!cancelled) {
        setLoading(true);
        setError(null);
      }
    }, 0);

    getMarketplaceAdSlots({
      search: searchQuery || undefined,
      type: selectedType === 'ALL' ? undefined : selectedType,
      category: selectedCategory || undefined,
      availableOnly,
      sort,
      page,
      limit: PAGE_SIZE,
    })
      .then((response) => {
        if (cancelled) return;

        setAdSlots(response.data);
        setMeta(response.meta);
        trackMarketplaceListViewed(response.data, listId);
        setCategoryOptions((previous) => {
          const merged = new Set(previous);
          response.data.forEach((slot) => {
            const category = slot.publisher?.category?.trim();
            if (category) merged.add(category);
          });
          return Array.from(merged).sort((a, b) => a.localeCompare(b));
        });
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load marketplace listings right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(kickoffTimer);
    };
  }, [availableOnly, listId, page, searchQuery, selectedCategory, selectedType, sort]);

  const paginationPages = useMemo(() => {
    if (!meta) return [];
    const start = Math.max(1, meta.page - 1);
    const end = Math.min(meta.totalPages, meta.page + 1);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [meta]);

  function clearFilters() {
    setSearchInput('');
    setSearchQuery('');
    setSelectedType('ALL');
    setSelectedCategory('');
    setAvailableOnly(false);
    setSort('price_desc');
    setPage(1);
  }

  const showingFrom = !meta || meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const showingTo = !meta ? 0 : Math.min(meta.total, meta.page * meta.limit);

  const controlsClass =
    'min-h-11 rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-sm text-[--color-foreground] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]';

  if (loading && !meta) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-11 animate-pulse rounded-lg bg-[--color-skeleton]" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="rounded-lg border border-[--color-border] p-4">
              <div className="mb-3 h-5 w-2/3 animate-pulse rounded bg-[--color-skeleton]" />
              <div className="mb-2 h-4 w-1/2 animate-pulse rounded bg-[--color-skeleton]" />
              <div className="mb-4 h-4 w-full animate-pulse rounded bg-[--color-skeleton]" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-[--color-skeleton]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[--color-border] bg-[--color-background] p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="slot-search" className="mb-1 block text-sm font-medium text-[--color-muted]">
              Search listings
            </label>
            <input
              id="slot-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by slot name, description, or publisher"
              className={`${controlsClass} w-full`}
            />
          </div>
          <div>
            <label htmlFor="slot-type" className="mb-1 block text-sm font-medium text-[--color-muted]">
              Format
            </label>
            <select
              id="slot-type"
              value={selectedType}
              onChange={(event) => {
                setSelectedType(event.target.value as 'ALL' | AdSlotType);
                setPage(1);
              }}
              className={`${controlsClass} w-full`}
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="slot-category"
              className="mb-1 block text-sm font-medium text-[--color-muted]"
            >
              Publisher category
            </label>
            <select
              id="slot-category"
              value={selectedCategory}
              onChange={(event) => {
                setSelectedCategory(event.target.value);
                setPage(1);
              }}
              className={`${controlsClass} w-full`}
            >
              <option value="">All categories</option>
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-h-11 items-center gap-2 rounded-lg border border-[--color-border] px-3 py-2 text-sm text-[--color-foreground]">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(event) => {
                  setAvailableOnly(event.target.checked);
                  setPage(1);
                }}
              />
              Available only
            </label>

            <button
              type="button"
              onClick={clearFilters}
              className="min-h-11 rounded-lg border border-[--color-border] px-3 py-2 text-sm text-[--color-foreground] hover:bg-[--color-surface-hover]"
            >
              Clear filters
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="slot-sort" className="text-sm text-[--color-muted]">
              Sort
            </label>
            <select
              id="slot-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as AdSlotSort);
                setPage(1);
              }}
              className={controlsClass}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-[--color-error-border] bg-[--color-error-bg] p-4 text-[--color-error-text]">
          <p className="font-medium">Unable to load listings</p>
          <p className="mt-1 text-sm">{error}</p>
        </div>
      )}

      {!error && adSlots.length === 0 && (
        <div className="rounded-lg border border-dashed border-[--color-border] p-10 text-center">
          <p className="text-lg font-semibold text-[--color-foreground]">No matching placements found</p>
          <p className="mt-1 text-sm text-[--color-muted]">
            Try a broader search or clear filters to see more inventory.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-11 rounded-lg bg-[--color-primary] px-4 py-2 font-semibold text-white hover:bg-[--color-primary-hover]"
          >
            View all listings
          </button>
        </div>
      )}

      {adSlots.length > 0 && (
        <>
          <div className="flex items-center justify-between" aria-live="polite">
            <p className="text-sm text-[--color-muted]">
              Showing <span className="font-semibold">{showingFrom}</span>-
              <span className="font-semibold">{showingTo}</span> of{' '}
              <span className="font-semibold">{meta?.total ?? adSlots.length}</span> placements
            </p>
            {loading && <p className="text-sm text-[--color-muted]">Updating results...</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {adSlots.map((slot, index) => (
              <Link
                key={slot.id}
                href={`/marketplace/${slot.id}`}
                className="group block rounded-lg border border-[--color-border] p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                onClick={() =>
                  trackPlacementSelected(slot, {
                    listId,
                    index: Math.max(showingFrom - 1 + index, 0),
                  })
                }
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-[--color-foreground] group-hover:text-[--color-primary]">
                    {slot.name}
                  </h3>
                  <span className={`rounded px-2 py-0.5 text-xs ${typeColors[slot.type]}`}>
                    {slot.type}
                  </span>
                </div>

                <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-[--color-muted]">
                  <span>by {slot.publisher?.name ?? 'Publisher'}</span>
                  {slot.publisher?.isVerified && (
                    <span className="rounded bg-[--color-badge-green-bg] px-2 py-0.5 text-xs font-medium text-[--color-badge-green-text]">
                      Verified
                    </span>
                  )}
                  {slot.publisher?.category && (
                    <span className="rounded bg-[--color-surface] px-2 py-0.5 text-xs text-[--color-foreground]">
                      {slot.publisher.category}
                    </span>
                  )}
                </div>

                {slot.description && (
                  <p className="mb-3 line-clamp-2 text-sm text-[--color-muted]">{slot.description}</p>
                )}

                <div className="mb-3 grid grid-cols-2 gap-2 text-xs text-[--color-muted]">
                  <div className="rounded bg-[--color-surface] px-2 py-1">
                    <p className="font-medium text-[--color-foreground]">
                      {formatAudience(slot.publisher?.monthlyViews)}
                    </p>
                    <p>Monthly views</p>
                  </div>
                  <div className="rounded bg-[--color-surface] px-2 py-1">
                    <p className="font-medium text-[--color-foreground]">
                      {formatAudience(slot.publisher?.subscriberCount)}
                    </p>
                    <p>Subscribers</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[--color-border] pt-3">
                  <span
                    className={`text-sm ${slot.isAvailable ? 'text-[--color-badge-green-text]' : 'text-[--color-muted]'}`}
                  >
                    {slot.isAvailable ? 'Available now' : 'Currently booked'}
                  </span>
                  <span className="font-semibold text-[--color-primary]">
                    {formatPrice(Number(slot.basePrice))}/mo
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <nav
              className="flex flex-col items-center justify-between gap-3 border-t border-[--color-border] pt-4 sm:flex-row"
              aria-label="Marketplace pagination"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={!meta.hasPreviousPage}
                className="min-h-11 rounded-lg border border-[--color-border] px-4 py-2 text-sm text-[--color-foreground] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <div className="flex items-center gap-2">
                {paginationPages.map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    className={`min-h-11 min-w-11 rounded-lg border px-3 py-2 text-sm ${
                      pageNumber === meta.page
                        ? 'border-[--color-primary] bg-[--color-primary] text-white'
                        : 'border-[--color-border] text-[--color-foreground] hover:bg-[--color-surface-hover]'
                    }`}
                    aria-current={pageNumber === meta.page ? 'page' : undefined}
                  >
                    {pageNumber}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={!meta.hasNextPage}
                className="min-h-11 rounded-lg border border-[--color-border] px-4 py-2 text-sm text-[--color-foreground] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
