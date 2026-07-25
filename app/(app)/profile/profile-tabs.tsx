'use client';

import { useState, type ReactNode } from 'react';

type Tab = 'info' | 'favorites' | 'bids';

function tabClass(active: boolean) {
  return `-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition ${
    active ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
  }`;
}

export default function ProfileTabs({
  showInvestorTabs,
  infoContent,
  favoritesContent,
  bidsContent,
}: {
  showInvestorTabs: boolean;
  infoContent: ReactNode;
  favoritesContent: ReactNode;
  bidsContent: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>('info');

  return (
    <div>
      <div className="flex gap-1 border-b border-slate-200">
        <button type="button" onClick={() => setTab('info')} className={tabClass(tab === 'info')}>
          Information
        </button>
        {showInvestorTabs && (
          <>
            <button type="button" onClick={() => setTab('favorites')} className={tabClass(tab === 'favorites')}>
              Favorites
            </button>
            <button type="button" onClick={() => setTab('bids')} className={tabClass(tab === 'bids')}>
              Bidding History
            </button>
          </>
        )}
      </div>

      <div className="mt-6">
        {tab === 'info' && infoContent}
        {tab === 'favorites' && showInvestorTabs && favoritesContent}
        {tab === 'bids' && showInvestorTabs && bidsContent}
      </div>
    </div>
  );
}
