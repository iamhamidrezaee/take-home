import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import type { Campaign } from '@/lib/types';
import { CampaignList } from './components/campaign-list';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

export default async function SponsorDashboard() {
  const reqHeaders = await headers();

  const session = await auth.api.getSession({ headers: reqHeaders });

  if (!session?.user) {
    redirect('/login');
  }

  const roleData = await getUserRole(session.user.id);
  if (roleData.role !== 'sponsor') {
    redirect('/');
  }

  let campaigns: Campaign[] = [];
  let fetchError: string | null = null;

  try {
    // Forward the cookie header so the backend auth middleware can validate the session
    const cookieHeader = reqHeaders.get('cookie') ?? '';

    const res = await fetch(
      `${API_URL}/api/campaigns?sponsorId=${roleData.sponsorId}`,
      {
        cache: 'no-store',
        headers: { cookie: cookieHeader },
      },
    );

    if (!res.ok) {
      fetchError = 'Failed to load campaigns';
    } else {
      campaigns = await res.json();
    }
  } catch {
    fetchError = 'Unable to connect to the server. Please try again later.';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Campaigns</h1>
      </div>

      <CampaignList campaigns={campaigns} error={fetchError} />
    </div>
  );
}
