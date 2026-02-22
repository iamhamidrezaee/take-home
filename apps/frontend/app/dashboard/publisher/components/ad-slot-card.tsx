'use client';

import { useState, useActionState } from 'react';
import type { AdSlot, ActionState } from '@/lib/types';
import { deleteAdSlotAction } from '../actions';
import { AdSlotForm } from './ad-slot-form';
import { SubmitButton } from '@/app/components/submit-button';
import { formatPrice } from '@/lib/utils';

interface AdSlotCardProps {
  adSlot: AdSlot;
}

const typeColors: Record<string, string> = {
  DISPLAY: 'bg-[--color-badge-blue-bg] text-[--color-badge-blue-text]',
  VIDEO: 'bg-[--color-badge-red-bg] text-[--color-badge-red-text]',
  NEWSLETTER: 'bg-[--color-badge-purple-bg] text-[--color-badge-purple-text]',
  PODCAST: 'bg-[--color-badge-orange-bg] text-[--color-badge-orange-text]',
  NATIVE: 'bg-[--color-badge-teal-bg] text-[--color-badge-teal-text]',
};

const initialState: ActionState = { success: false };

export function AdSlotCard({ adSlot }: AdSlotCardProps) {
  const [editing, setEditing] = useState(false);
  const [deleteState, deleteDispatch] = useActionState(deleteAdSlotAction, initialState);

  if (editing) {
    return <AdSlotForm adSlot={adSlot} onClose={() => setEditing(false)} />;
  }

  return (
    <div className="rounded-xl border border-[--color-border] p-4 transition duration-200 motion-reduce:transition-none hover:-translate-y-0.5 hover:shadow-sm">
      <div className="mb-2 flex items-start justify-between">
        <h3 className="font-semibold">{adSlot.name}</h3>
        <span className={`rounded px-2 py-0.5 text-xs ${typeColors[adSlot.type] || 'bg-[--color-surface] text-[--color-foreground]'}`}>
          {adSlot.type}
        </span>
      </div>

      {adSlot.description && (
        <p className="mb-3 text-sm text-[--color-muted] line-clamp-2">{adSlot.description}</p>
      )}

      <div className="mb-3 flex items-center justify-between">
        <span
          className={`text-sm ${adSlot.isAvailable ? 'text-[--color-badge-green-text]' : 'text-[--color-muted]'}`}
        >
          {adSlot.isAvailable ? 'Available' : 'Booked'}
        </span>
        <span className="font-semibold text-[--color-primary]">
          {formatPrice(Number(adSlot.basePrice))}/mo
        </span>
      </div>

      {typeof adSlot._count?.placements === 'number' && (
        <p className="mb-3 text-xs text-[--color-muted]">
          Placements booked: {adSlot._count.placements}
        </p>
      )}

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
            if (!window.confirm('Delete this ad slot? This action cannot be undone.')) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="id" value={adSlot.id} />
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
