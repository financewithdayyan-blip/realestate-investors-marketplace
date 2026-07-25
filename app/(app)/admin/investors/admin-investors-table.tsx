'use client';

import { useMemo, useState } from 'react';
import { getAvatarUrl } from '@/lib/supabase/storage';
import { FUNDING_TYPE_LABELS, INVESTOR_TYPE_LABELS, type Profile, type UserRole } from '@/lib/types';
import PromoteButton from './promote-button';

export type InvestorRow = Profile & { bidCount: number; acceptedCount: number };

const ROLE_TABS: { key: UserRole | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'investor', label: 'Investors' },
  { key: 'admin', label: 'Admins' },
];

export default function AdminInvestorsTable({ rows, currentUserId }: { rows: InvestorRow[]; currentUserId: string }) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length };
    for (const r of rows) c[r.role] = (c[r.role] ?? 0) + 1;
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (roleFilter !== 'all' && r.role !== roleFilter) return false;
      if (!q) return true;
      return (
        (r.full_name ?? '').toLowerCase().includes(q) ||
        (r.company_name ?? '').toLowerCase().includes(q) ||
        (r.phone ?? '').toLowerCase().includes(q)
      );
    });
  }, [rows, query, roleFilter]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setRoleFilter(tab.key)}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
              roleFilter === tab.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">
              {counts[tab.key] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 w-full max-w-xs">
        <div className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, company, phone…"
            className="w-full rounded-md border border-slate-300 py-2 pl-8 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
            <circle cx="9" cy="9" r="6" />
            <path d="M17 17l-3.5-3.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Investor</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Profile</th>
              <th className="px-4 py-3">Bids</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-slate-200">
                      {p.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={getAvatarUrl(p.avatar_url)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-500">
                          {(p.full_name ?? '?').charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium text-slate-900">{p.full_name ?? 'Unnamed'}</span>
                        {p.id === currentUserId && (
                          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">You</span>
                        )}
                      </div>
                      <span
                        className={`inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
                          p.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {p.role}
                      </span>
                      {p.company_name && <div className="mt-0.5 truncate text-xs text-slate-400">{p.company_name}</div>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.phone ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.investor_type && (
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {INVESTOR_TYPE_LABELS[p.investor_type]}
                      </span>
                    )}
                    {p.funding_type && (
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {FUNDING_TYPE_LABELS[p.funding_type]}
                      </span>
                    )}
                    {p.has_proof_of_funds && (
                      <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                        POF ready
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {p.bidCount > 0 ? (
                    <span>
                      {p.bidCount}
                      {p.acceptedCount > 0 && <span className="ml-1 text-green-700">({p.acceptedCount} won)</span>}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500">{new Date(p.created_at).toLocaleDateString('en-US')}</td>
                <td className="px-4 py-3 text-right">
                  {p.id !== currentUserId && <PromoteButton userId={p.id} role={p.role} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-500">
            {rows.length === 0 ? 'No users yet.' : 'No users match your search/filter.'}
          </p>
        )}
      </div>
    </div>
  );
}
