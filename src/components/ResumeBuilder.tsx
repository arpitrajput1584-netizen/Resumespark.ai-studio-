import { AlertCircle, ArrowRight, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { ResumeInput, UserProfile } from '../types/resume.ts';

interface ResumeBuilderProps {
  input: ResumeInput;
  onChange: (next: ResumeInput) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
  limitReached: boolean;
  user: UserProfile | null;
  guestGenerationsLeft: number;
  onOpenUpgrade: () => void;
  onFillSample: () => void;
  onResetForm: () => void;
}

export function ResumeBuilder({
  input,
  onChange,
  onSubmit,
  isGenerating,
  errorMessage,
  limitReached,
  user,
  guestGenerationsLeft,
  onOpenUpgrade,
  onFillSample,
  onResetForm,
}: ResumeBuilderProps) {
  const updateJob = (
    index: number,
    field: 'company' | 'role' | 'dates' | 'bullets',
    value: string,
  ) => {
    const updated = input.workHistory.map((job, idx) =>
      idx === index ? { ...job, [field]: value } : job,
    );
    onChange({ ...input, workHistory: updated });
  };

  const addJob = () => {
    onChange({
      ...input,
      workHistory: [
        ...input.workHistory,
        {
          id: `job-${Date.now()}`,
          company: '',
          role: '',
          dates: '',
          bullets: '',
        },
      ],
    });
  };

  const removeJob = (index: number) => {
    if (input.workHistory.length <= 1) return;
    onChange({
      ...input,
      workHistory: input.workHistory.filter((_, idx) => idx !== index),
    });
  };

  const updateEducation = (
    index: number,
    field: 'school' | 'degree' | 'dates' | 'details',
    value: string,
  ) => {
    const updated = input.education.map((edu, idx) =>
      idx === index ? { ...edu, [field]: value } : edu,
    );
    onChange({ ...input, education: updated });
  };

  const addEducation = () => {
    onChange({
      ...input,
      education: [
        ...input.education,
        {
          id: `edu-${Date.now()}`,
          school: '',
          degree: '',
          dates: '',
          details: '',
        },
      ],
    });
  };

  const removeEducation = (index: number) => {
    if (input.education.length <= 1) return;
    onChange({
      ...input,
      education: input.education.filter((_, idx) => idx !== index),
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const quotaText = user
    ? user.plan === 'pro'
      ? 'Pro plan · Unlimited resume generations'
      : `Free plan · ${Math.max(0, user.freeGenerationLimit - user.generationsThisMonth)} of ${user.freeGenerationLimit} resume generation left this month`
    : `Free trial · ${guestGenerationsLeft} of 1 generation left this month`;

  return (
    <section className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 sm:py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-1.5 font-mono">{quotaText}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              Build your ATS-friendly resume
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Share your real background below. We will strengthen your wording and suggest places
              like <span className="font-mono text-[#0B1F3A]">[X%]</span> where you can add numbers.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onFillSample}
              disabled={isGenerating}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
            >
              Fill sample resume
            </button>
            <button
              type="button"
              onClick={onResetForm}
              disabled={isGenerating}
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
            >
              Clear
            </button>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-8">
          {/* Basic Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A] mb-5">
              About you and your target role
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="full-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Full name <span className="text-red-600">*</span>
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  value={input.fullName}
                  onChange={(e) => onChange({ ...input, fullName: e.target.value })}
                  placeholder="Jordan Rivera"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="target-job"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Target job title <span className="text-red-600">*</span>
                </label>
                <input
                  id="target-job"
                  type="text"
                  required
                  value={input.targetJobTitle}
                  onChange={(e) => onChange({ ...input, targetJobTitle: e.target.value })}
                  placeholder="Customer Success Manager"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="years-exp"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Years of experience
                </label>
                <input
                  id="years-exp"
                  type="text"
                  value={input.yearsExperience}
                  onChange={(e) => onChange({ ...input, yearsExperience: e.target.value })}
                  placeholder="5 years"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-info"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Contact line (optional)
                </label>
                <input
                  id="contact-info"
                  type="text"
                  value={input.contactInfo}
                  onChange={(e) => onChange({ ...input, contactInfo: e.target.value })}
                  placeholder="Austin, TX · jordan@email.com · (555) 123-4567"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>
            </div>
          </div>

          {/* Work History */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1F3A]">Work history</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  List your most recent roles first. Put each task or achievement on a new line.
                </p>
              </div>
            </div>

            <div className="space-y-8 divide-y divide-slate-200">
              {input.workHistory.map((job, idx) => (
                <div key={job.id} className={idx > 0 ? 'pt-7' : ''}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-[#0B1F3A]">
                      Position {idx + 1}
                    </span>
                    {input.workHistory.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeJob(idx)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove job</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Company <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={job.company}
                        onChange={(e) => updateJob(idx, 'company', e.target.value)}
                        placeholder="Northstar Cloud"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Role <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={job.role}
                        onChange={(e) => updateJob(idx, 'role', e.target.value)}
                        placeholder="Account Specialist"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Dates
                      </label>
                      <input
                        type="text"
                        value={job.dates}
                        onChange={(e) => updateJob(idx, 'dates', e.target.value)}
                        placeholder="Mar 2022 – Present"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Bullet points / what you did <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={job.bullets}
                      onChange={(e) => updateJob(idx, 'bullets', e.target.value)}
                      placeholder={
                        'Managed onboarding for new business clients\nAnswered customer questions via email and calls\nCreated help guides for common billing issues'
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addJob}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1F3A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#1D4ED8]" />
              <span>Add another job</span>
            </button>
          </div>

          {/* Education */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-[#0B1F3A] mb-5">Education</h2>

            <div className="space-y-6 divide-y divide-slate-200">
              {input.education.map((edu, idx) => (
                <div key={edu.id} className={idx > 0 ? 'pt-6' : ''}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-[#0B1F3A]">
                      School {idx + 1}
                    </span>
                    {input.education.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducation(idx)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        School or organization
                      </label>
                      <input
                        type="text"
                        value={edu.school}
                        onChange={(e) => updateEducation(idx, 'school', e.target.value)}
                        placeholder="State University"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Degree or certificate
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                        placeholder="B.A. in Communications"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Dates
                      </label>
                      <input
                        type="text"
                        value={edu.dates}
                        onChange={(e) => updateEducation(idx, 'dates', e.target.value)}
                        placeholder="2016 – 2020"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addEducation}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-[#0B1F3A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Add another school</span>
            </button>
          </div>

          {/* Skills */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <label htmlFor="skills-input" className="block font-display text-lg font-semibold text-[#0B1F3A] mb-1.5">
              Skills and tools
            </label>
            <p className="text-xs text-slate-500 mb-3">
              Separate skills with commas (for example: Salesforce, Client Onboarding, SQL, Excel).
            </p>
            <textarea
              id="skills-input"
              rows={3}
              value={input.skills}
              onChange={(e) => onChange({ ...input, skills: e.target.value })}
              placeholder="Client Onboarding, CRM Management, Zendesk, Account Renewals, Excel, Cross-functional Communication"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-900">Could not generate resume</p>
                  <p className="text-sm text-red-800 mt-0.5">{errorMessage}</p>
                </div>
              </div>
              {limitReached && (
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#132F56] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Upgrade to Pro ($9/mo)
                </button>
              )}
            </div>
          )}

          {/* Loading Feedback or Primary Generate Button */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {isGenerating ? (
              <div className="flex items-center gap-3 text-[#0B1F3A]">
                <Loader2 className="h-5 w-5 animate-spin text-[#1D4ED8] shrink-0" />
                <div>
                  <p className="text-sm font-semibold">
                    Improving your resume now...
                  </p>
                  <p className="text-xs text-slate-500">
                    Rewriting bullets with stronger action verbs and matching keywords for{' '}
                    {input.targetJobTitle || 'your target role'}.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                Your inputs stay saved here if you want to edit or regenerate.
              </p>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#132F56] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Working...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Improve my resume</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
