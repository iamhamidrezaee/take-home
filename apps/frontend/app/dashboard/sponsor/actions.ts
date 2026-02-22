'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

/** Forward the session cookie so the backend auth middleware can validate. */
async function getCookieHeader(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore.toString();
}

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

export async function createCampaignAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const budget = formData.get('budget') as string | null;
  const startDate = formData.get('startDate') as string | null;
  const endDate = formData.get('endDate') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (!name?.trim()) fieldErrors.name = 'Name is required';
  if (!budget || isNaN(Number(budget)) || Number(budget) <= 0)
    fieldErrors.budget = 'Budget must be a positive number';
  if (!startDate) fieldErrors.startDate = 'Start date is required';
  if (!endDate) fieldErrors.endDate = 'End date is required';

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  try {
    const res = await fetch(`${API_URL}/api/campaigns`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: await getCookieHeader() },
      body: JSON.stringify({
        name: name!.trim(),
        description: description?.trim() || undefined,
        budget: Number(budget),
        startDate,
        endDate,
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { success: false, error: (body as { error?: string }).error || 'Failed to create campaign' };
    }

    revalidatePath('/dashboard/sponsor');
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to connect to the server' };
  }
}

// ---------------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------------

export async function updateCampaignAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = formData.get('id') as string | null;
  if (!id) return { success: false, error: 'Campaign ID is missing' };

  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const budget = formData.get('budget') as string | null;
  const startDate = formData.get('startDate') as string | null;
  const endDate = formData.get('endDate') as string | null;
  const status = formData.get('status') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (name !== null && !name.trim()) fieldErrors.name = 'Name cannot be empty';
  if (budget !== null && (isNaN(Number(budget)) || Number(budget) <= 0))
    fieldErrors.budget = 'Budget must be a positive number';

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  try {
    const body: Record<string, unknown> = {};
    if (name) body.name = name.trim();
    if (description !== null) body.description = description?.trim() || '';
    if (budget) body.budget = Number(budget);
    if (startDate) body.startDate = startDate;
    if (endDate) body.endDate = endDate;
    if (status) body.status = status;

    const res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie: await getCookieHeader() },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { success: false, error: (data as { error?: string }).error || 'Failed to update campaign' };
    }

    revalidatePath('/dashboard/sponsor');
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to connect to the server' };
  }
}

// ---------------------------------------------------------------------------
// Delete
// ---------------------------------------------------------------------------

export async function deleteCampaignAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = formData.get('id') as string | null;
  if (!id) return { success: false, error: 'Campaign ID is missing' };

  try {
    const res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'DELETE',
      headers: { cookie: await getCookieHeader() },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { success: false, error: (data as { error?: string }).error || 'Failed to delete campaign' };
    }

    revalidatePath('/dashboard/sponsor');
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to connect to the server' };
  }
}
