import { ArrowLeft, Mail } from 'lucide-react';

interface ContactProps {
  onBack: () => void;
}

export function Contact({ onBack }: ContactProps) {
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
          Contact Support
        </h1>
        <p className="text-xs text-slate-500 mb-8">We're here to help with your job search</p>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <p>
            Have a question about your resume generations, billing, account settings, or feedback on ResumeSpark? Reach out to our support team anytime.
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex items-center gap-4">
            <div className="rounded-full bg-blue-100 p-3 text-[#1D4ED8]">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Support Email</p>
              <a href="mailto:support@resumespark.com" className="text-base font-bold text-[#0B1F3A] hover:underline">
                support@resumespark.com
              </a>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            We typically reply within 24 hours on business days.
          </p>
        </div>
      </div>
    </section>
  );
}
