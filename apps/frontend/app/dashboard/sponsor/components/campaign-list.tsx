'use client';

import { useState } from 'react';
import type { Campaign } from '@/lib/types';
import { DashboardEmptyState, DashboardErrorState } from '@/app/components/dashboard-states';
import { CampaignCard } from './campaign-card';
import { CampaignForm } from './campaign-form';

interface CampaignListProps {
  campaigns: Campaign[];
  error?: string | null;
}

export function CampaignList({ campaigns, error }: CampaignListProps) {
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
          {showCreate ? 'Cancel' : '+ New Campaign'}
        </button>
      </div>

      {showCreate && <CampaignForm onClose={() => setShowCreate(false)} />}

      {campaigns.length === 0 && !showCreate ? (
        <DashboardEmptyState
          title="No campaigns yet"
          description="Create a campaign to define goals, budget, and dates before booking placements."
          action={
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="min-h-11 rounded-lg bg-[--color-primary] px-4 py-2 text-sm font-semibold text-white hover:bg-[--color-primary-hover]"
            >
              Create first campaign
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}
    </div>
  );
}
