import { AlertCircle, Check, Loader2, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/resume.ts';

interface UpgradeModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  authToken: string | null;
  onClose: () => void;
  onOpenAuth: () => void;
}

export function UpgradeModal({
  isOpen,
  user,
  authToken,
  onClose,
  onOpenAuth,
}: UpgradeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckout = async () => {
    if (!user || !authToken) {
      onClose();
      onOpenAuth();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/billing/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
      });
      const data = (await res.json()) as {
        url?: string;
        configured?: boolean;
        alreadyPro?: boolean;
        error?: string;
      };

      if (data.alreadyPro) {
        onClose();
        return;
      }

      if (!res.ok || !data.url) {
        setError(
          data.error ||
            'Could not start secure checkout. Please check that Stripe billing is configured in Settings > Secrets.',
        );
        setLoading(false);
        return;
      }

      window.location.assign(data.url);
    } catch {
      setError('Could not connect to the billing service. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="upgrade-modal-title" className="font-display text-xl font-bold text-[#0B1F3A]">
              Upgrade to ResumeSpark Pro
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              <span className="font-mono font-bold text-[#0B1F3A]">$9/month</span> · Cancel anytime
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="space-y-3 text-sm text-slate-700 mb-6">
          <li className="flex items-start gap-2.5">
            <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
            <span>Unlimited AI resume rewrites every month</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
            <span>Unlimited job match keyword scans</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
            <span>Unlimited saved resume versions and PDF downloads</span>
          </li>
        </ul>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 mb-5 flex items-start gap-2.5 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <span>
            You will be redirected to Stripe Checkout to pay safely. ResumeSpark never collects or
            stores your payment details.
          </span>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleCheckout}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#132F56] transition-colors cursor-pointer disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {user ? 'Continue to Stripe Checkout ($9/mo)' : 'Sign up or log in to upgrade'}
          </span>
        </button>
      </div>
    </div>
  );
}
