import { ArrowLeft } from 'lucide-react';

interface TermsOfServiceProps {
  onBack: () => void;
}

export function TermsOfService({ onBack }: TermsOfServiceProps) {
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
          Terms of Service
        </h1>
        <p className="text-xs text-slate-500 mb-8">Last updated: December 2026</p>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <p>
            Welcome to ResumeSpark. By accessing or using our website and resume building services, you
            agree to be bound by these Terms of Service.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            1. Use of Services
          </h2>
          <p>
            ResumeSpark provides AI-assisted resume rewriting, ATS keyword analysis, and document
            export tools. You agree to provide accurate information and to use the service only for lawful
            job search and career development purposes.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            2. Subscriptions & Billing
          </h2>
          <p>
            ResumeSpark offers a free tier with monthly generation limits and a Pro subscription plan
            ($9/month) for unlimited generations and scans. Pro subscriptions renew monthly until canceled.
            You can cancel anytime through your account or billing provider.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            3. Intellectual Property & User Content
          </h2>
          <p>
            You retain full ownership of all resume content, work history, and text you enter into
            ResumeSpark. We do not claim ownership of your career data.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            4. Support & Contact
          </h2>
          <p>
            For questions, billing inquiries, or support, please reach out to us at{' '}
            <a href="mailto:support@resumespark.com" className="text-[#1D4ED8] underline">
              support@resumespark.com
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
