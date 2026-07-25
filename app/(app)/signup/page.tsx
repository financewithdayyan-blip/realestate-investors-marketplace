import Link from 'next/link';

export default function SignupPage() {
  return (
    <div className="mx-auto my-12 max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-6 w-6">
          <rect x="4" y="8.5" width="12" height="8" rx="1.8" />
          <path strokeLinecap="round" d="M6.5 8.5V6a3.5 3.5 0 017 0v2.5" />
        </svg>
      </div>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Invitation only</h1>
      <p className="mt-2 text-sm text-slate-600">
        Bluebird Disposition is currently invite-only. Accounts are created by an admin — reach out if you should have access.
      </p>
      <Link href="/login" className="mt-6 inline-block text-sm font-medium text-blue-600 hover:underline">
        ← Back to login
      </Link>
    </div>
  );
}
