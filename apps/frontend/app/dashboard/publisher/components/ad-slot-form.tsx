'use client';

import { useActionState, useEffect, useRef } from 'react';
import type { AdSlot, ActionState } from '@/lib/types';
import { createAdSlotAction, updateAdSlotAction } from '../actions';
import { SubmitButton } from '@/app/components/submit-button';

interface AdSlotFormProps {
  adSlot?: AdSlot;
  onClose: () => void;
}

const initialState: ActionState = { success: false };

const AD_SLOT_TYPES = ['DISPLAY', 'VIDEO', 'NATIVE', 'NEWSLETTER', 'PODCAST'] as const;

export function AdSlotForm({ adSlot, onClose }: AdSlotFormProps) {
  const isEdit = !!adSlot;
  const action = isEdit ? updateAdSlotAction : createAdSlotAction;
  const [state, dispatch] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  const inputCls =
    'w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-sm text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]';

  return (
    <form ref={formRef} action={dispatch} className="rounded-lg border border-[--color-border] p-5 space-y-4">
      <h3 className="text-lg font-semibold">{isEdit ? 'Edit Ad Slot' : 'New Ad Slot'}</h3>

      {state.error && (
        <div className="rounded border border-[--color-error-border] bg-[--color-error-bg] p-3 text-sm text-[--color-error-text]">{state.error}</div>
      )}

      {isEdit && <input type="hidden" name="id" value={adSlot.id} />}

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
        <input id="name" name="name" type="text" defaultValue={adSlot?.name ?? ''} className={inputCls} />
        {state.fieldErrors?.name && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.name}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
        <textarea id="description" name="description" rows={2} defaultValue={adSlot?.description ?? ''} className={inputCls} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="type" className="mb-1 block text-sm font-medium">Type</label>
          <select id="type" name="type" defaultValue={adSlot?.type ?? ''} className={inputCls}>
            <option value="" disabled>Select type...</option>
            {AD_SLOT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {state.fieldErrors?.type && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.type}</p>}
        </div>
        <div>
          <label htmlFor="basePrice" className="mb-1 block text-sm font-medium">Price ($/mo)</label>
          <input id="basePrice" name="basePrice" type="number" step="0.01" min="0" defaultValue={adSlot?.basePrice ?? ''} className={inputCls} />
          {state.fieldErrors?.basePrice && <p className="mt-1 text-xs text-[--color-error-text]">{state.fieldErrors.basePrice}</p>}
        </div>
        <div>
          <label htmlFor="position" className="mb-1 block text-sm font-medium">Position</label>
          <input id="position" name="position" type="text" placeholder="e.g. header, sidebar" defaultValue={adSlot?.position ?? ''} className={inputCls} />
        </div>
      </div>

      {isEdit && (
        <div className="flex items-center gap-2">
          <input
            id="isAvailable"
            name="isAvailable"
            type="checkbox"
            defaultChecked={adSlot?.isAvailable ?? true}
            value="true"
            className="h-4 w-4 rounded border-[--color-border]"
          />
          <label htmlFor="isAvailable" className="text-sm font-medium">Available for booking</label>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <SubmitButton label={isEdit ? 'Save Changes' : 'Create Ad Slot'} pendingLabel="Saving..." />
        <button type="button" onClick={onClose} className="rounded-lg border border-[--color-border] px-4 py-2 text-sm text-[--color-foreground] hover:bg-[--color-surface-hover]">
          Cancel
        </button>
      </div>
    </form>
  );
}
