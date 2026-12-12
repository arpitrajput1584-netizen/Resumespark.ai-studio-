import { ArrowLeft } from 'lucide-react';

interface PrivacyPolicyProps {
  onBack: () => void;
}

export function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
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
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 mb-8">Last updated: December 2026</p>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <p>
            ResumeSpark ("we", "our", or "us") respects your privacy and is committed to protecting
            your personal data. This Privacy Policy explains what information we collect, how we use it,
            and how we keep it secure when you use our resume building and job matching services.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            1. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Account Information:</strong> When you sign up for an account, we collect your name
              and email address securely.
            </li>
            <li>
              <strong>Resume Data:</strong> The work history, education, skills, and contact details you
              enter into the builder or save to your account.
            </li>
            <li>
              <strong>Usage Data:</strong> Basic analytics such as visit counts and generation counts to
              enforce your monthly plan limits.
            </li>
          </ul>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            2. How We Use Your Information
          </h2>
          <p>
            We use your data solely to provide, maintain, and improve ResumeSpark—including AI resume
            rewriting, job match analysis, and saving your resume versions so you can access them across
            sessions. We never sell your personal information or resume data to third parties.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            3. Data Security & Storage
          </h2>
          <p>
            All passwords are securely hashed. Payments are processed safely through Stripe Checkout,
            meaning ResumeSpark never collects or stores your credit card numbers. All AI communications are
            encrypted in transit.
          </p>

          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">
            4. Contact Us
          </h2>
          <p>
            If you have any questions about this Privacy Policy or your data, please contact our support
            team at <a href="mailto:support@resumespark.com" className="text-[#1D4ED8] underline">support@resumespark.com</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
