'use client';

import { useActionState, useEffect, useRef } from 'react';
import type { Campaign, ActionState } from '@/lib/types';
import { createCampaignAction, updateCampaignAction } from '../actions';
import { SubmitButton } from '@/app/components/submit-button';

interface CampaignFormProps {
  campaign?: Campaign;
  onClose: () => void;
}

const initialState: ActionState = { success: false };

export function CampaignForm({ campaign, onClose }: CampaignFormProps) {
  const isEdit = !!campaign;
  const action = isEdit ? updateCampaignAction : createCampaignAction;
  const [state, dispatch] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // Auto-close on success
  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  const inputCls =
    'w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-sm text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]';

  return (
    <form ref={formRef} action={dispatch} className="rounded-lg border border-[--color-border] p-5 space-y-4">
      <h3 className="text-lg font-semibold">{isEdit ? 'Edit Campaign' : 'New Campaign'}</h3>

      {state.error && (
        <div className="rounded border border-[--color-error-border] bg-[--color-error-bg] p-3 text-sm text-[--color-error-text]">{state.error}</div>
      )}

      {isEdit && <input type="hidden" name="id" value={campaign.id} />}

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
        <input id="name" name="name" type="text" defaultValue={campaign?.name ?? ''} className={inputCls} />
        {state.fieldErrors?.name && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.name}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
        <textarea id="description" name="description" rows={2} defaultValue={campaign?.description ?? ''} className={inputCls} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="budget" className="mb-1 block text-sm font-medium">Budget ($)</label>
          <input id="budget" name="budget" type="number" step="0.01" min="0" defaultValue={campaign?.budget ?? ''} className={inputCls} />
          {state.fieldErrors?.budget && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.budget}</p>}
        </div>
        <div>
          <label htmlFor="startDate" className="mb-1 block text-sm font-medium">Start Date</label>
          <input id="startDate" name="startDate" type="date" defaultValue={campaign?.startDate?.slice(0, 10) ?? ''} className={inputCls} />
          {state.fieldErrors?.startDate && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.startDate}</p>}
        </div>
        <div>
          <label htmlFor="endDate" className="mb-1 block text-sm font-medium">End Date</label>
          <input id="endDate" name="endDate" type="date" defaultValue={campaign?.endDate?.slice(0, 10) ?? ''} className={inputCls} />
          {state.fieldErrors?.endDate && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.endDate}</p>}
        </div>
      </div>

      {isEdit && (
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium">Status</label>
          <select id="status" name="status" defaultValue={campaign?.status ?? 'DRAFT'} className={inputCls}>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton label={isEdit ? 'Save Changes' : 'Create Campaign'} pendingLabel="Saving..." />
        <button type="button" onClick={onClose} className="rounded-lg border border-[--color-border] px-4 py-2 text-sm text-[--color-foreground] hover:bg-[--color-surface-hover]">
          Cancel
        </button>
      </div>
    </form>
  );
}
