import type { Metadata } from 'next';
import { AdSlotDetail } from './components/ad-slot-detail';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

interface Props {
  params: Promise<{ id: string }>;
}

interface SlotSummary {
  id: string;
  name: string;
  description?: string;
  type: string;
  publisher?: {
    name: string;
  };
}

async function fetchSlotSummary(id: string): Promise<SlotSummary | null> {
  try {
    const response = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      next: { revalidate: 120 },
    });

    if (!response.ok) return null;
    return (await response.json()) as SlotSummary;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const slot = await fetchSlotSummary(id);

  if (!slot) {
    return {
      title: 'Placement not found',
      description: 'The requested sponsorship placement could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const description =
    slot.description?.trim() ||
    `Explore ${slot.type.toLowerCase()} inventory from ${slot.publisher?.name ?? 'a verified publisher'} and request this placement on Anvara.`;

  return {
    title: `${slot.name} Placement`,
    description,
    openGraph: {
      title: `${slot.name} | Anvara Marketplace`,
      description,
      url: `/marketplace/${slot.id}`,
      type: 'article',
    },
    alternates: {
      canonical: `/marketplace/${slot.id}`,
    },
  };
}

export default async function AdSlotPage({ params }: Props) {
  const { id } = await params;

  return <AdSlotDetail id={id} />;
}
