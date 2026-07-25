'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  {
    href: '/admin',
    label: 'Dashboard',
    exact: true,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-[18px] w-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.5L10 3l7 5.5V17a1 1 0 01-1 1h-4v-5H8v5H4a1 1 0 01-1-1V8.5z" />
      </svg>
    ),
  },
  {
    href: '/admin/listings',
    label: 'Listings',
    exact: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-[18px] w-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 17V6.2a1 1 0 01.45-.83l5-3.34a1 1 0 011.1 0l5 3.34a1 1 0 01.45.83V17M4 17h12M4 17H2.5M16 17h1.5M7.5 8h1M7.5 11h1M11.5 8h1M11.5 11h1M8.5 17v-3.5h3V17" />
      </svg>
    ),
  },
  {
    href: '/admin/offers',
    label: 'Offers',
    exact: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-[18px] w-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 10.5l3-3a1.5 1.5 0 012.12 0l.38.38a1.5 1.5 0 002.12 0L13 5m4.5 5.5l-3 3a1.5 1.5 0 01-2.12 0l-.38-.38a1.5 1.5 0 00-2.12 0L7 16M2.5 6v3.5H6M17.5 14v-3.5H14" />
      </svg>
    ),
  },
  {
    href: '/admin/investors',
    label: 'Investors',
    exact: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-[18px] w-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 8a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM4.5 17a5.5 5.5 0 0111 0M16 6.5a2 2 0 110-4 2 2 0 010 4zM16.5 10a4 4 0 013 3.8" />
      </svg>
    ),
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="sticky top-0 hidden w-52 shrink-0 self-start lg:block">
        <div className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Admin</div>
        <nav className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? 'bg-[#081120] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <nav className="-mx-3 mb-4 flex gap-1 overflow-x-auto border-b border-slate-200 px-3 pb-px lg:hidden">
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                active ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
