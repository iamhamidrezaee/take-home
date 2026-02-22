'use client';

import { useState } from 'react';
import type { AdSlot } from '@/lib/types';
import { DashboardEmptyState, DashboardErrorState } from '@/app/components/dashboard-states';
import { AdSlotCard } from './ad-slot-card';
import { AdSlotForm } from './ad-slot-form';

interface AdSlotListProps {
  adSlots: AdSlot[];
  error?: string | null;
}

export function AdSlotList({ adSlots, error }: AdSlotListProps) {
  const [showCreate, setShowCreate] = useState(false);

  if (error) {
    return (
      <DashboardErrorState
        message={error}
        action={
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-11 rounded-lg border border-[--color-error-border] bg-[--color-background] px-4 py-2 text-sm font-medium text-[--color-error-text] hover:bg-[--color-error-bg]"
          >
            Retry
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="min-h-11 rounded-lg bg-[--color-primary] px-4 py-2 text-sm font-semibold text-white hover:bg-[--color-primary-hover]"
        >
          {showCreate ? 'Cancel' : '+ New Ad Slot'}
        </button>
      </div>

      {showCreate && <AdSlotForm onClose={() => setShowCreate(false)} />}

      {adSlots.length === 0 && !showCreate ? (
        <DashboardEmptyState
          title="No ad slots yet"
          description="Create your first listing so sponsors can discover and request your inventory."
          action={
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="min-h-11 rounded-lg bg-[--color-primary] px-4 py-2 text-sm font-semibold text-white hover:bg-[--color-primary-hover]"
            >
              Create first ad slot
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {adSlots.map((slot) => (
            <AdSlotCard key={slot.id} adSlot={slot} />
          ))}
        </div>
      )}
    </div>
  );
}
