import { ArrowLeft, HelpCircle } from 'lucide-react';

interface HelpCenterProps {
  onBack: () => void;
}

export function HelpCenter({ onBack }: HelpCenterProps) {
  return (
    <section className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 bg-white rounded-xl border border-slate-200 p-8 sm:p-12 shadow-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] mb-4">
          Help Center & FAQs
        </h1>
        <p className="text-xs text-slate-500 mb-8">Frequently asked questions about ResumeSpark</p>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-4">
              <h3 className="font-semibold text-[#0B1F3A] mb-1">How does ResumeSpark's AI rewrite work?</h3>
              <p className="text-slate-600">
                You enter your rough work history notes and target role. Our AI rewrites each bullet using strong action verbs and professional phrasing, while keeping all facts strictly truthful and inserting placeholders like [X%] where you should add your metrics.
              </p>
            </div>

            <div className="border-b border-slate-200 pb-4">
              <h3 className="font-semibold text-[#0B1F3A] mb-1">What is included in the Free plan?</h3>
              <p className="text-slate-600">
                The Free plan includes 1 AI resume generation per month and 1 trial job match scan, along with full inline section editing, text copying, and PDF export.
              </p>
            </div>

            <div className="border-b border-slate-200 pb-4">
              <h3 className="font-semibold text-[#0B1F3A] mb-1">How do I upgrade to Pro?</h3>
              <p className="text-slate-600">
                You can upgrade to Pro ($9/month) at any time for unlimited resume generations, unlimited job match scans, and unlimited saved resume versions. Payments are handled securely via Stripe Checkout.
              </p>
            </div>

            <div className="border-b border-slate-200 pb-4">
              <h3 className="font-semibold text-[#0B1F3A] mb-1">How do I delete my data or account?</h3>
              <p className="text-slate-600">
                You can permanently delete your account and all saved resumes instantly from the Saved Resumes / Account section using the "Delete my account" button.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <HelpCircle className="h-5 w-5 text-[#1D4ED8]" />
              <span className="font-medium text-slate-800">Still have questions?</span>
            </div>
            <a href="mailto:support@resumespark.com" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
              Email support@resumespark.com
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
