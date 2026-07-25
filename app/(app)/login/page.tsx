'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setSubmitting(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    const redirectParam = searchParams.get('redirect');
    const destination = redirectParam || (profile?.role === 'admin' ? '/admin' : '/listings');

    router.push(destination);
    router.refresh();
  }

  return (
    <div className="mx-auto my-8 flex max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      <div className="hidden w-2/5 shrink-0 flex-col justify-between bg-[#081120] p-8 text-white lg:flex">
        <div>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/logo-bird-icon.png" alt="" className="h-8 w-8 object-contain" />
            <span className="font-[family-name:var(--font-serif)] text-lg font-bold text-white">
              Bluebird <span className="italic font-semibold text-blue-300">Disposition</span>
            </span>
          </div>
          <h2 className="mt-12 font-[family-name:var(--font-serif)] text-3xl font-bold leading-snug">
            Off-market deals, delivered first.
          </h2>
          <ul className="mt-8 space-y-3.5 text-sm text-slate-300">
            {[
              'Real-time bidding on every deal',
              'ARV, comps, and repair estimates included',
              'New off-market listings added weekly',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0 text-blue-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 10.5l4 4 8-9" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} Bluebird Disposition</p>
      </div>

      <div className="w-full p-8 lg:w-3/5 lg:p-10">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to access your deals.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <div className="relative mt-1">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
                <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5.5l7 5 7-5" />
              </svg>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <div className="relative mt-1">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
                <rect x="4" y="8.5" width="12" height="8" rx="1.8" />
                <path strokeLinecap="round" d="M6.5 8.5V6a3.5 3.5 0 017 0v2.5" />
              </svg>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Logging in…' : 'Log in'}
            {!submitting && (
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h12m0 0l-4-4m4 4l-4 4" />
              </svg>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Access is by invitation only. Contact your admin if you need an account.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
