'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  DEAL_TYPE_LABELS,
  FUNDING_TYPE_LABELS,
  INVESTOR_TYPE_LABELS,
  type DealType,
  type FundingType,
  type InvestorType,
  type Profile,
} from '@/lib/types';

const ALL_INVESTOR_TYPES: InvestorType[] = ['fix-flip', 'brrrr', 'rental', 'long-term', 'other'];
const ALL_DEAL_TYPES: DealType[] = ['cash', 'subject_to', 'seller_finance', 'novation'];
const ALL_FUNDING_TYPES: FundingType[] = ['cash', 'hard_money', 'private_money', 'conventional', 'other'];

export default function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const isInvestor = profile.role !== 'admin';

  const [fullName, setFullName] = useState(profile.full_name ?? '');
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [companyName, setCompanyName] = useState(profile.company_name ?? '');
  const [investorType, setInvestorType] = useState<InvestorType | ''>(profile.investor_type ?? '');
  const [dealTypeInterests, setDealTypeInterests] = useState<DealType[]>(profile.deal_type_interests ?? []);
  const [preferredMarkets, setPreferredMarkets] = useState(profile.preferred_markets ?? '');
  const [budgetMin, setBudgetMin] = useState(profile.budget_min?.toString() ?? '');
  const [budgetMax, setBudgetMax] = useState(profile.budget_max?.toString() ?? '');
  const [fundingType, setFundingType] = useState<FundingType | ''>(profile.funding_type ?? '');
  const [yearsExperience, setYearsExperience] = useState(profile.years_experience?.toString() ?? '');
  const [dealsClosed, setDealsClosed] = useState(profile.deals_closed?.toString() ?? '');
  const [hasProofOfFunds, setHasProofOfFunds] = useState(profile.has_proof_of_funds);
  const [bio, setBio] = useState(profile.bio ?? '');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function toggleDealType(dt: DealType) {
    setDealTypeInterests((prev) => (prev.includes(dt) ? prev.filter((d) => d !== dt) : [...prev, dt]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSubmitting(true);

    const supabase = createClient();

    try {
      let avatarPath = profile.avatar_url;

      if (avatarFile) {
        const newPath = `${profile.id}/${Date.now()}-${avatarFile.name}`;
        const { error: uploadError } = await supabase.storage.from('avatars').upload(newPath, avatarFile);
        if (uploadError) throw uploadError;

        if (profile.avatar_url) {
          await supabase.storage.from('avatars').remove([profile.avatar_url]);
        }
        avatarPath = newPath;
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName || null,
          phone: phone || null,
          avatar_url: avatarPath,
          company_name: companyName || null,
          investor_type: investorType || null,
          deal_type_interests: dealTypeInterests,
          preferred_markets: preferredMarkets || null,
          budget_min: budgetMin ? Number(budgetMin) : null,
          budget_max: budgetMax ? Number(budgetMax) : null,
          funding_type: fundingType || null,
          years_experience: yearsExperience ? Number(yearsExperience) : null,
          deals_closed: dealsClosed ? Number(dealsClosed) : null,
          has_proof_of_funds: hasProofOfFunds,
          bio: bio || null,
        })
        .eq('id', profile.id);
      if (updateError) throw updateError;

      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Basic Info</h3>

        <div>
          <label className="block text-sm font-medium text-slate-700">Profile photo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
            className="mt-1 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Phone number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Company / LLC name</label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Bailey Street Holdings LLC"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {isInvestor && (
        <div className="space-y-4 border-t border-slate-100 pt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Investment Profile</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">I&apos;m mainly interested in</label>
              <select
                value={investorType}
                onChange={(e) => setInvestorType(e.target.value as InvestorType | '')}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Select one</option>
                {ALL_INVESTOR_TYPES.map((it) => (
                  <option key={it} value={it}>{INVESTOR_TYPE_LABELS[it]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Typical funding source</label>
              <select
                value={fundingType}
                onChange={(e) => setFundingType(e.target.value as FundingType | '')}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Select one</option>
                {ALL_FUNDING_TYPES.map((ft) => (
                  <option key={ft} value={ft}>{FUNDING_TYPE_LABELS[ft]}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Deal structures you work with</label>
            <div className="mt-2 flex flex-wrap gap-3">
              {ALL_DEAL_TYPES.map((dt) => (
                <label key={dt} className="flex items-center gap-1.5 text-sm text-slate-700">
                  <input type="checkbox" checked={dealTypeInterests.includes(dt)} onChange={() => toggleDealType(dt)} />
                  {DEAL_TYPE_LABELS[dt]}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Preferred markets</label>
            <input
              value={preferredMarkets}
              onChange={(e) => setPreferredMarkets(e.target.value)}
              placeholder="e.g. Phoenix AZ, Dallas TX, Tampa FL"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Budget min ($)</label>
              <input
                type="number"
                min={0}
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Budget max ($)</label>
              <input
                type="number"
                min={0}
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Years investing</label>
              <input
                type="number"
                min={0}
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Deals closed</label>
              <input
                type="number"
                min={0}
                value={dealsClosed}
                onChange={(e) => setDealsClosed(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={hasProofOfFunds} onChange={(e) => setHasProofOfFunds(e.target.checked)} />
            I have proof of funds / pre-approval ready to provide on request
          </label>

          <div>
            <label className="block text-sm font-medium text-slate-700">About you</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Anything else worth knowing — your buying criteria, timeline, how you like to close deals, etc."
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && !error && <p className="text-sm text-green-600">Profile updated.</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {submitting ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}
