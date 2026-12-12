import { ArrowRight, Check, FileText, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/resume.ts';

interface LandingPageProps {
  user: UserProfile | null;
  onStartFreeTrial: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onStartUpgrade: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onOpenHelp: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function LandingPage({
  user,
  onStartFreeTrial,
  onOpenAuth,
  onStartUpgrade,
  onOpenAbout,
  onOpenContact,
  onOpenHelp,
  onOpenPrivacy,
  onOpenTerms,
}: LandingPageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main className="bg-white text-slate-900">
      {/* Hero Section */}
      <section className="bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-200 mb-4 tracking-wide">
                Clear, honest resumes built for modern hiring
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.12] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Get more interviews with a resume that passes ATS
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl mb-8">
                Most companies use automated screening software to sort applications before a person
                reads them. ResumeSpark turns your real work history into clear, results-focused
                bullets that match the job you want—without making anything up.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartFreeTrial}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-base font-semibold text-[#0B1F3A] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start free trial</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup')}
                    className="inline-flex items-center justify-center rounded-lg border border-blue-300/40 px-5 py-3.5 text-base font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Create free account
                  </button>
                )}
              </div>

              <p className="mt-6 text-sm text-blue-200/90">
                Free trial includes 1 resume rewrite per month · No credit card required
              </p>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full overflow-hidden rounded-xl border border-white/15 bg-[#132F56] shadow-2xl">
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/hero_resumespark_workspace_1797037505973.jpg"
                    alt="Printed single-column ATS-friendly resume on a clean dark navy and white desk"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover min-h-[280px] lg:min-h-[420px]"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#132F56] to-[#0B1F3A]">
                    <FileText className="h-12 w-12 text-blue-200 mb-4" />
                    <p className="font-display text-lg font-semibold text-white">
                      Single-column ATS layout
                    </p>
                    <p className="mt-2 max-w-xs text-sm text-blue-200">
                      Clean typography and plain structure that hiring software reads accurately.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              From rough notes to an interview-ready resume in three steps
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              No complicated templates or formatting puzzles. Just share what you have actually done
              and let ResumeSpark organize it clearly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
              <p className="font-mono text-sm font-semibold text-[#1D4ED8] mb-3">01.</p>
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">
                Enter your real work history
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Add your target job title, past roles, education, and skills in plain language. Even
                rough notes work fine.
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
              <p className="font-mono text-sm font-semibold text-[#1D4ED8] mb-3">02.</p>
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">
                Strengthen every bullet point
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                We rewrite your bullets with clear action verbs and job keywords—and flag places
                where you can fill in real numbers like [X%].
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50">
              <p className="font-mono text-sm font-semibold text-[#1D4ED8] mb-3">03.</p>
              <h3 className="font-display text-lg font-semibold text-[#0B1F3A] mb-2">
                Match job postings and download
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Paste any job description to spot missing keywords, edit any section inline, copy
                the text, or download a clean one-column PDF.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Before / After Proof Section */}
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                Truthful rewrites, never made-up numbers
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Many tools invent fake percentages that can hurt you in an interview. ResumeSpark
                keeps every claim honest and inserts clear placeholders like <span className="font-mono text-[#0B1F3A] font-medium">[X%]</span> whenever
                you should add your own metric.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase mb-3">
                  Before
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  "Responsible for answering customer support tickets and helping train new team
                  members on our software."
                </p>
              </div>

              <div className="rounded-xl border border-[#1D4ED8]/30 bg-[#0B1F3A] p-6 text-white">
                <p className="text-xs font-semibold tracking-wide text-blue-200 uppercase mb-3">
                  After ResumeSpark
                </p>
                <p className="text-sm text-slate-100 leading-relaxed">
                  "Resolved [X+] weekly customer support tickets while maintaining a [X%]
                  satisfaction rating, and onboarded [X] new specialists on CRM workflows."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Watch YouTube Section */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold text-[#1D4ED8] uppercase tracking-wider mb-2 block">
                Watch
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                ResumeSpark AI Channel
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Tutorials, AI resume tips, and career guides to help you land your next job. Subscribe for weekly walkthroughs and live resume optimization sessions.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#132F56] transition-colors"
                >
                  Subscribe on YouTube
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-lg">
                <iframe
                  src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                  title="ResumeSpark AI Channel Latest Video"
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              Simple pricing for your job search
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Start free to test your resume, then upgrade whenever you are applying to multiple
              roles. Cancel anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
            {/* Free Plan */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-8">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0B1F3A]">Free</h3>
                <p className="mt-1 text-sm text-slate-600">
                  For testing one role or updating your current resume
                </p>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-display font-mono text-4xl font-bold text-[#0B1F3A]">
                    $0
                  </span>
                  <span className="text-sm text-slate-500">per month</span>
                </div>

                <ul className="mt-8 space-y-3.5 text-sm text-slate-700">
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                    <span>1 AI resume generation per month</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                    <span>1 trial job description keyword scan</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                    <span>Inline section editing, copy text, and PDF export</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                    <span>Save your resume when you sign up with email</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onStartFreeTrial}
                className="mt-8 w-full rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Start free trial
              </button>
            </div>

            {/* Pro Plan */}
            <div className="flex flex-col justify-between rounded-xl bg-[#0B1F3A] p-8 text-white">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-bold text-white">Pro</h3>
                  <span className="text-xs font-medium text-blue-200">Best for active applicants</span>
                </div>
                <p className="mt-1 text-sm text-blue-100/80">
                  For tailoring your resume to every role you apply for
                </p>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-display font-mono text-4xl font-bold text-white">
                    $9
                  </span>
                  <span className="text-sm text-blue-200">per month</span>
                </div>

                <ul className="mt-8 space-y-3.5 text-sm text-slate-100">
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-blue-300 mt-0.5 shrink-0" />
                    <span>Unlimited AI resume generations every month</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-blue-300 mt-0.5 shrink-0" />
                    <span>Unlimited job match keyword scans and suggestions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-blue-300 mt-0.5 shrink-0" />
                    <span>Unlimited saved resume versions and PDF downloads</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-blue-300 mt-0.5 shrink-0" />
                    <span>Edit and re-export anytime from your saved library</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onStartUpgrade}
                className="mt-8 w-full rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] hover:bg-blue-50 transition-colors cursor-pointer"
              >
                {user?.plan === 'pro' ? 'You are on Pro' : 'Upgrade to Pro'}
              </button>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-2.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0" />
            <span>
              Payments are processed through Stripe Checkout. ResumeSpark never stores your credit
              card or payment details.
            </span>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 py-8 sm:px-6 text-sm text-slate-600">
          <span className="font-display font-bold text-[#0B1F3A]">ResumeSpark</span>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenAbout}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              About
            </button>
            <span className="text-slate-400 text-xs">Careers (Coming soon)</span>
            <button
              type="button"
              onClick={onOpenContact}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Contact
            </button>
            <span className="text-slate-400 text-xs">Blog (Coming soon)</span>
            <button
              type="button"
              onClick={onOpenHelp}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Help Center
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={onOpenTerms}
              className="hover:text-[#0B1F3A] cursor-pointer"
            >
              Terms of Service
            </button>
            <a
              href="mailto:support@resumespark.com"
              className="hover:text-[#0B1F3A] transition-colors font-medium text-[#1D4ED8]"
            >
              support@resumespark.com
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
