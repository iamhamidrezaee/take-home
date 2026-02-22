import type { Metadata } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google';
import type { ReactNode } from 'react';
import './globals.css';
import { Nav } from './components/nav';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3847'),
  title: {
    default: 'Anvara Marketplace',
    template: '%s | Anvara',
  },
  description: 'Sponsorship marketplace connecting sponsors with premium publishers.',
  openGraph: {
    title: 'Anvara Marketplace',
    description: 'Find high-performing sponsorship placements and launch campaigns faster.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Anvara',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anvara Marketplace',
    description: 'Find high-performing sponsorship placements and launch campaigns faster.',
  },
};

export default function RootLayout({ children }: { children: Readonly<ReactNode> }) {
  // HINT: If using React Query, you would wrap children with QueryClientProvider here
  // See: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Nav />
        <main className="mx-auto max-w-6xl p-4">{children}</main>
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}
