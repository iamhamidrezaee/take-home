'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

async function getCookieHeader(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore.toString();
}

const VALID_TYPES = ['DISPLAY', 'VIDEO', 'NATIVE', 'NEWSLETTER', 'PODCAST'];

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

export async function createAdSlotAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const type = formData.get('type') as string | null;
  const basePrice = formData.get('basePrice') as string | null;
  const position = formData.get('position') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (!name?.trim()) fieldErrors.name = 'Name is required';
  if (!type || !VALID_TYPES.includes(type)) fieldErrors.type = 'Select a valid type';
  if (!basePrice || isNaN(Number(basePrice)) || Number(basePrice) <= 0)
    fieldErrors.basePrice = 'Price must be a positive number';

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  try {
    const res = await fetch(`${API_URL}/api/ad-slots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: await getCookieHeader() },
      body: JSON.stringify({
        name: name!.trim(),
        description: description?.trim() || undefined,
        type,
        basePrice: Number(basePrice),
        position: position?.trim() || undefined,
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { success: false, error: (body as { error?: string }).error || 'Failed to create ad slot' };
    }

    revalidatePath('/dashboard/publisher');
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to connect to the server' };
  }
}

// ---------------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------------

export async function updateAdSlotAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = formData.get('id') as string | null;
  if (!id) return { success: false, error: 'Ad slot ID is missing' };

  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const type = formData.get('type') as string | null;
  const basePrice = formData.get('basePrice') as string | null;
  const position = formData.get('position') as string | null;
  const isAvailable = formData.get('isAvailable') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (name !== null && !name.trim()) fieldErrors.name = 'Name cannot be empty';
  if (type !== null && !VALID_TYPES.includes(type)) fieldErrors.type = 'Select a valid type';
  if (basePrice !== null && (isNaN(Number(basePrice)) || Number(basePrice) <= 0))
    fieldErrors.basePrice = 'Price must be a positive number';

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  try {
    const body: Record<string, unknown> = {};
    if (name) body.name = name.trim();
    if (description !== null) body.description = description?.trim() || '';
    if (type) body.type = type;
    if (basePrice) body.basePrice = Number(basePrice);
    if (position !== null) body.position = position?.trim() || '';
    if (isAvailable !== null) body.isAvailable = isAvailable === 'true';

    const res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie: await getCookieHeader() },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { success: false, error: (data as { error?: string }).error || 'Failed to update ad slot' };
    }

    revalidatePath('/dashboard/publisher');
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to connect to the server' };
  }
}

// ---------------------------------------------------------------------------
// Delete
// ---------------------------------------------------------------------------

export async function deleteAdSlotAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = formData.get('id') as string | null;
  if (!id) return { success: false, error: 'Ad slot ID is missing' };

  try {
    const res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      method: 'DELETE',
      headers: { cookie: await getCookieHeader() },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { success: false, error: (data as { error?: string }).error || 'Failed to delete ad slot' };
    }

    revalidatePath('/dashboard/publisher');
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to connect to the server' };
  }
}
