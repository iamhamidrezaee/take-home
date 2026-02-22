'use client';

import { useState, useActionState } from 'react';
import type { Campaign, ActionState } from '@/lib/types';
import { deleteCampaignAction } from '../actions';
import { CampaignForm } from './campaign-form';
import { SubmitButton } from '@/app/components/submit-button';
import { formatPrice } from '@/lib/utils';

interface CampaignCardProps {
  campaign: Campaign;
}

const statusColors: Record<string, string> = {
  DRAFT: 'bg-[--color-badge-gray-bg] text-[--color-badge-gray-text]',
  ACTIVE: 'bg-[--color-badge-green-bg] text-[--color-badge-green-text]',
  PAUSED: 'bg-[--color-badge-yellow-bg] text-[--color-badge-yellow-text]',
  COMPLETED: 'bg-[--color-badge-blue-bg] text-[--color-badge-blue-text]',
  CANCELLED: 'bg-[--color-badge-red-bg] text-[--color-badge-red-text]',
};

const initialState: ActionState = { success: false };

export function CampaignCard({ campaign }: CampaignCardProps) {
  const [editing, setEditing] = useState(false);
  const [deleteState, deleteDispatch] = useActionState(deleteCampaignAction, initialState);
  const progress =
    campaign.budget > 0 ? (Number(campaign.spent) / Number(campaign.budget)) * 100 : 0;

  if (editing) {
    return <CampaignForm campaign={campaign} onClose={() => setEditing(false)} />;
  }

  return (
    <div className="rounded-xl border border-[--color-border] p-4 transition duration-200 motion-reduce:transition-none hover:-translate-y-0.5 hover:shadow-sm">
      <div className="mb-2 flex items-start justify-between">
        <h3 className="font-semibold">{campaign.name}</h3>
        <span
          className={`rounded px-2 py-0.5 text-xs ${statusColors[campaign.status] || 'bg-[--color-surface] text-[--color-foreground]'}`}
        >
          {campaign.status}
        </span>
      </div>

      {campaign.description && (
        <p className="mb-3 text-sm text-[--color-muted] line-clamp-2">{campaign.description}</p>
      )}

      <div className="mb-2">
        <div className="flex justify-between text-sm">
          <span className="text-[--color-muted]">Budget</span>
          <span>
            {formatPrice(Number(campaign.spent))} / {formatPrice(Number(campaign.budget))}
          </span>
        </div>
        <div className="mt-1 h-1.5 rounded-full bg-[--color-skeleton]">
          <div
            className="h-1.5 rounded-full bg-[--color-primary]"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      <div className="mb-3 text-xs text-[--color-muted]">
        {new Date(campaign.startDate).toLocaleDateString()} -{' '}
        {new Date(campaign.endDate).toLocaleDateString()}
      </div>

      {deleteState.error && (
        <p className="mb-2 text-xs text-[--color-error-text]">{deleteState.error}</p>
      )}

      <div className="flex items-center gap-2 border-t border-[--color-border] pt-3">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="min-h-10 rounded border border-[--color-border] px-3 py-1 text-xs text-[--color-foreground] hover:bg-[--color-surface-hover]"
        >
          Edit
        </button>
        <form
          action={deleteDispatch}
          onSubmit={(event) => {
            if (!window.confirm('Delete this campaign? This action cannot be undone.')) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="id" value={campaign.id} />
          <SubmitButton
            label="Delete"
            pendingLabel="Deleting..."
            variant="danger"
            className="min-h-10 px-3 py-1 text-xs"
          />
        </form>
      </div>
    </div>
  );
}
