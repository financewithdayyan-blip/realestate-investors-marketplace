import '../globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { getProfile } from '@/lib/supabase/dal';
import HeaderSearch from './header-search';
import UserMenu from './user-menu';

export const metadata: Metadata = {
  title: 'Bluebird Disposition — Portal',
  description: 'Bluebird Disposition investor portal',
};

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap"
        rel="stylesheet"
      />
      <div className="flex h-screen flex-col bg-slate-50 text-slate-900">
        <header className="shrink-0 bg-[#081120]">
          <div className="flex items-center justify-between px-6 py-3.5 lg:px-10">
            <Link href={profile?.role === 'admin' ? '/admin' : '/listings'} className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/logo-bird-icon.png" alt="" className="h-7 w-7 object-contain" />
              <span className="font-[family-name:var(--font-serif)] text-lg font-bold text-white">
                Bluebird <span className="italic font-semibold text-blue-300">Disposition</span>
              </span>
            </Link>
            <div className="flex flex-1 justify-center px-6">
              <Suspense fallback={null}>
                <HeaderSearch />
              </Suspense>
            </div>
            {profile && (
              <nav className="flex items-center gap-6 text-sm font-medium text-slate-300">
                <Link href="/listings" className="transition hover:text-white">Listings</Link>
                {profile.role === 'admin' && (
                  <>
                    <Link href="/admin" className="transition hover:text-white">Dashboard</Link>
                    <Link href="/admin/listings" className="transition hover:text-white">Manage Listings</Link>
                    <Link href="/admin/offers" className="transition hover:text-white">Offers</Link>
                  </>
                )}
                <UserMenu fullName={profile.full_name} avatarUrl={profile.avatar_url} />
              </nav>
            )}
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto px-3 py-8 lg:px-6">{children}</main>
      </div>
    </>
  );
}
