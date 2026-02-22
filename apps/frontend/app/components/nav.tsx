'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { authClient } from '@/auth-client';
import { cn } from '@/lib/utils';

type UserRole = 'sponsor' | 'publisher' | null;

export function Nav() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [role, setRole] = useState<UserRole>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291'}/api/auth/role/${user.id}`,
    )
      .then((res) => res.json())
      .then((data) => setRole(data.role))
      .catch(() => setRole(null));
  }, [user?.id]);

  const links = [
    { href: '/marketplace', label: 'Marketplace', visible: true },
    { href: '/dashboard/sponsor', label: 'My Campaigns', visible: !!user && role === 'sponsor' },
    { href: '/dashboard/publisher', label: 'My Ad Slots', visible: !!user && role === 'publisher' },
  ].filter((link) => link.visible);

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  const linkClassName = (href: string) =>
    cn(
      'inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive(href)
        ? 'bg-[--color-badge-indigo-bg] text-[--color-badge-indigo-text]'
        : 'text-[--color-muted] hover:bg-[--color-surface-hover] hover:text-[--color-foreground]',
    );

  return (
    <header className="border-b border-[--color-border]">
      <nav className="mx-auto max-w-6xl p-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-xl font-bold text-[--color-primary]">
            Anvara
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClassName(link.href)}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {isPending ? (
              <span className="text-sm text-[--color-muted]">Checking session...</span>
            ) : user ? (
              <>
                <span className="text-sm text-[--color-muted]">
                  {user.name} {role && `(${role})`}
                </span>
                <button
                  onClick={async () => {
                    await authClient.signOut({
                      fetchOptions: {
                        onSuccess: () => {
                          window.location.href = '/';
                        },
                      },
                    });
                  }}
                  className="min-h-11 rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-lg bg-[--color-primary] px-4 py-2 text-sm font-semibold text-white hover:bg-[--color-primary-hover]"
              >
                Login
              </Link>
            )}
          </div>

          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[--color-border] px-3 py-2 text-sm md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-navigation" className="mt-3 space-y-2 border-t border-[--color-border] pt-3 md:hidden">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className={linkClassName(link.href)}>
                {link.label}
              </Link>
            ))}

            {isPending ? (
              <p className="rounded-lg border border-[--color-border] px-3 py-2 text-sm text-[--color-muted]">
                Checking session...
              </p>
            ) : user ? (
              <>
                <p className="rounded-lg border border-[--color-border] px-3 py-2 text-sm text-[--color-muted]">
                  Signed in as {user.name} {role && `(${role})`}
                </p>
                <button
                  onClick={async () => {
                    await authClient.signOut({
                      fetchOptions: {
                        onSuccess: () => {
                          window.location.href = '/';
                        },
                      },
                    });
                  }}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[--color-primary] px-4 py-2 text-sm font-semibold text-white hover:bg-[--color-primary-hover]"
              >
                Login
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
