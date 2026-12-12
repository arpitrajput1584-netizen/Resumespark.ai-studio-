import { AlertCircle, ArrowLeft, Check, Loader2, Plus, SearchCheck } from 'lucide-react';
import { useState } from 'react';
import type { ImprovedResume, JobMatchResult, ResumeInput, SuggestedAddition, UserProfile } from '../types/resume.ts';
import { formatDraftInputAsText, formatImprovedResumeAsText } from '../utils/resumeText.ts';

interface JobMatchToolProps {
  improvedResume: ImprovedResume | null;
  draftInput: ResumeInput;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
  matchResult: JobMatchResult | null;
  isScanning: boolean;
  errorMessage: string | null;
  limitReached: boolean;
  user: UserProfile | null;
  guestScansLeft: number;
  onScan: () => void;
  onApplySuggestion: (addition: SuggestedAddition) => void;
  onAddMissingKeywordToSkills: (keyword: string) => void;
  onOpenUpgrade: () => void;
  onBackToResultOrBuilder: () => void;
}

const SAMPLE_JOB_DESCRIPTION = `We are hiring a Customer Success Manager to help mid-market B2B SaaS customers adopt our platform and grow long-term account value.

Responsibilities:
- Lead client onboarding, quarterly business reviews (QBRs), and executive check-ins.
- Track product adoption, net revenue retention (NRR), and renewal risk in Gainsight and Salesforce.
- Partner closely with Product and Support teams to resolve escalations and share customer feedback.
- Build scalable playbooks, training webinars, and self-serve documentation.

Requirements:
- 3+ years in Customer Success or Account Management for B2B software.
- Hands-on experience with Salesforce, Gainsight, or HubSpot.
- Strong communication, stakeholder management, and data-driven reporting skills.`;

export function JobMatchTool({
  improvedResume,
  draftInput,
  jobDescription,
  onJobDescriptionChange,
  matchResult,
  isScanning,
  errorMessage,
  limitReached,
  user,
  guestScansLeft,
  onScan,
  onApplySuggestion,
  onAddMissingKeywordToSkills,
  onOpenUpgrade,
  onBackToResultOrBuilder,
}: JobMatchToolProps) {
  const [appliedKeys, setAppliedKeys] = useState<Record<string, boolean>>({});

  const resumeSummaryText = improvedResume
    ? formatImprovedResumeAsText(improvedResume)
    : formatDraftInputAsText(draftInput);

  const hasResumeContent = resumeSummaryText.trim().length >= 30;

  const quotaLabel = user
    ? user.plan === 'pro'
      ? 'Pro plan · Unlimited job match scans'
      : `Free plan · ${Math.max(0, user.freeJobScanLimit - user.jobScansThisMonth)} of ${user.freeJobScanLimit} trial scan left this month`
    : `Free trial · ${guestScansLeft} of 1 trial scan left this month`;

  const handleApply = (key: string, addition: SuggestedAddition) => {
    onApplySuggestion(addition);
    setAppliedKeys((prev) => ({ ...prev, [key]: true }));
  };

  const handleAddSkill = (keyword: string) => {
    onAddMissingKeywordToSkills(keyword);
    setAppliedKeys((prev) => ({ ...prev, [`kw:${keyword}`]: true }));
  };

  return (
    <section className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackToResultOrBuilder}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-3 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{improvedResume ? 'Back to improved resume' : 'Back to resume builder'}</span>
            </button>
            <p className="text-xs font-medium text-[#1D4ED8] font-mono">{quotaLabel}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] mt-1">
              Job match tool
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Paste a job posting below to see which keywords are missing from your resume and get
              truthful suggestions you can add in one click.
            </p>
          </div>
        </div>

        {/* Input Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <label
              htmlFor="job-description-input"
              className="text-sm font-semibold text-[#0B1F3A]"
            >
              Paste job description
            </label>
            <button
              type="button"
              onClick={() => onJobDescriptionChange(SAMPLE_JOB_DESCRIPTION)}
              disabled={isScanning}
              className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer disabled:opacity-50"
            >
              Use sample job posting
            </button>
          </div>

          <textarea
            id="job-description-input"
            rows={7}
            value={jobDescription}
            onChange={(e) => onJobDescriptionChange(e.target.value)}
            placeholder="Paste the responsibilities, requirements, and qualifications from the job posting..."
            className="w-full rounded-lg border border-slate-300 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
          />

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              {hasResumeContent
                ? `Comparing against: ${improvedResume ? `${improvedResume.fullName} (Improved resume)` : `${draftInput.fullName || 'Your draft'} (Builder draft)`}`
                : 'Fill in your resume in the Builder first so we have something to compare.'}
            </p>

            <button
              type="button"
              onClick={onScan}
              disabled={isScanning || !hasResumeContent}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#132F56] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Scanning job posting...</span>
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" />
                  <span>Scan job description</span>
                </>
              )}
            </button>
          </div>

          {isScanning && (
            <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-[#0B1F3A]">
              Comparing your resume against the job description and checking for missing skills...
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{errorMessage}</p>
              </div>
              {limitReached && (
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132F56] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Upgrade to Pro ($9/mo)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {matchResult && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-500 mb-1">
                Analyzed role: {matchResult.jobTitleDetected}
              </p>
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">
                Keyword comparison
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">{matchResult.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-200">
                <div>
                  <h3 className="text-sm font-semibold text-[#0B1F3A] mb-3">
                    Missing keywords ({matchResult.missingKeywords.length})
                  </h3>
                  {matchResult.missingKeywords.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Great news—your resume already covers the main keywords from this posting.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {matchResult.missingKeywords.map((kw, idx) => {
                        const isAdded = Boolean(appliedKeys[`kw:${kw}`]);
                        return (
                          <li
                            key={idx}
                            className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm"
                          >
                            <span className="text-slate-800 font-medium">{kw}</span>
                            {improvedResume && (
                              <button
                                type="button"
                                onClick={() => handleAddSkill(kw)}
                                disabled={isAdded}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer disabled:text-emerald-700 disabled:no-underline"
                              >
                                {isAdded ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Added</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>Add to skills</span>
                                  </>
                                )}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#0B1F3A] mb-3">
                    Already matched ({matchResult.matchedKeywords.length})
                  </h3>
                  {matchResult.matchedKeywords.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      None of the primary job terms were found yet—review the suggestions below.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {matchResult.matchedKeywords.map((kw, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
                        >
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>{kw}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Suggested Additions */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">
                Suggested additions
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Only add suggestions that accurately reflect your real experience. Replace any{' '}
                <span className="font-mono text-[#0B1F3A]">[X%]</span> placeholders with your own
                numbers.
              </p>

              <div className="space-y-4">
                {matchResult.suggestedAdditions.map((item, idx) => {
                  const key = `sug-${idx}`;
                  const applied = Boolean(appliedKeys[key]);
                  return (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-[#1D4ED8]">
                          Section: {item.section}
                        </p>
                        <p className="text-sm font-medium text-[#0B1F3A] leading-relaxed">
                          "{item.suggestion}"
                        </p>
                        <p className="text-xs text-slate-500">{item.reason}</p>
                      </div>

                      {improvedResume && (
                        <button
                          type="button"
                          onClick={() => handleApply(key, item)}
                          disabled={applied}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-800"
                        >
                          {applied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Added to resume</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5 text-[#1D4ED8]" />
                              <span>Add to resume</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
