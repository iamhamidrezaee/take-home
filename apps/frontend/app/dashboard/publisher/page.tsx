import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import type { AdSlot } from '@/lib/types';
import { AdSlotList } from './components/ad-slot-list';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

export default async function PublisherDashboard() {
  const reqHeaders = await headers();

  const session = await auth.api.getSession({ headers: reqHeaders });

  if (!session?.user) {
    redirect('/login');
  }

  const roleData = await getUserRole(session.user.id);
  if (roleData.role !== 'publisher') {
    redirect('/');
  }

  let adSlots: AdSlot[] = [];
  let fetchError: string | null = null;

  try {
    // Forward the cookie header so the backend auth middleware can validate the session
    const cookieHeader = reqHeaders.get('cookie') ?? '';

    const res = await fetch(
      `${API_URL}/api/ad-slots?publisherId=${roleData.publisherId}`,
      {
        cache: 'no-store',
        headers: { cookie: cookieHeader },
      },
    );

    if (!res.ok) {
      fetchError = 'Failed to load ad slots';
    } else {
      adSlots = await res.json();
    }
  } catch {
    fetchError = 'Unable to connect to the server. Please try again later.';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Ad Slots</h1>
      </div>

      <AdSlotList adSlots={adSlots} error={fetchError} />
    </div>
  );
}
