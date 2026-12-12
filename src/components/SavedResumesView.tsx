import { FileText, Loader2, Plus, Trash2 } from 'lucide-react';
import type { SavedResumeRecord, UserProfile } from '../types/resume.ts';

interface AnalyticsOverview {
  visits: number;
  signups: number;
  generations: number;
  jobScans: number;
  upgrades: number;
}

interface SavedResumesViewProps {
  user: UserProfile | null;
  resumes: SavedResumeRecord[];
  analytics: AnalyticsOverview | null;
  isLoading: boolean;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenResume: (record: SavedResumeRecord) => void;
  onDeleteResume: (id: string) => void;
  onCreateNew: () => void;
  onOpenUpgrade: () => void;
  onDeleteAccount: () => Promise<void>;
}

export function SavedResumesView({
  user,
  resumes,
  analytics,
  isLoading,
  onOpenAuth,
  onOpenResume,
  onDeleteResume,
  onCreateNew,
  onOpenUpgrade,
  onDeleteAccount,
}: SavedResumesViewProps) {
  if (!user) {
    return (
      <section className="bg-slate-50 min-h-[calc(100vh-4rem)] py-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6 text-center">
          <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10">
            <FileText className="mx-auto h-10 w-10 text-[#1D4ED8] mb-4" />
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
              Save your resumes for later
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Create a free account or log in to store your improved resumes, come back to edit
              any section, and download updated PDFs anytime.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="w-full sm:w-auto rounded-lg bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#132F56] cursor-pointer"
              >
                Create free account
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
              >
                Log in
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Account Header & Plan Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">{user.email}</p>
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A] mt-1">
              Welcome back, {user.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <span className="font-semibold text-[#0B1F3A]">
                {user.plan === 'pro' ? 'Pro plan ($9/month)' : 'Free plan ($0/month)'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-xs">
                {user.plan === 'pro'
                  ? 'Unlimited generations & job match scans'
                  : `${user.generationsThisMonth}/${user.freeGenerationLimit} resume generation used · ${user.jobScansThisMonth}/${user.freeJobScanLimit} job scan used`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {user.plan === 'free' && (
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="rounded-lg border border-[#1D4ED8] bg-blue-50 px-4 py-2.5 text-sm font-semibold text-[#1D4ED8] hover:bg-blue-100 transition-colors cursor-pointer"
              >
                Upgrade to Pro ($9/mo)
              </button>
            )}
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New resume</span>
            </button>
          </div>
        </div>

        {/* Saved Resumes List */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 mb-8">
          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] mb-5">
            Your saved resumes
          </h2>

          {isLoading ? (
            <div className="flex items-center gap-3 py-8 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
              <span>Loading your saved resumes...</span>
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-sm font-medium text-[#0B1F3A]">No saved resumes yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Create your first resume in the Builder and it will appear here automatically.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Start a resume</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {resumes.map((item) => (
                <div
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      <span>{item.improved ? 'Improved ATS resume ready' : 'Draft saved'}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono">
                        Updated {new Date(item.updatedAt).toLocaleDateString()}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenResume(item)}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
                    >
                      Open & edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteResume(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Basic Activity Analytics */}
        {analytics && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 mb-8">
            <h2 className="font-display text-sm font-semibold text-[#0B1F3A] mb-4">
              ResumeSpark activity summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div>
                <p className="text-xs text-slate-500">Site visits</p>
                <p className="font-mono text-xl font-bold text-[#0B1F3A] mt-1">
                  {analytics.visits}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Accounts created</p>
                <p className="font-mono text-xl font-bold text-[#0B1F3A] mt-1">
                  {analytics.signups}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Resumes improved</p>
                <p className="font-mono text-xl font-bold text-[#0B1F3A] mt-1">
                  {analytics.generations}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Job scans run</p>
                <p className="font-mono text-xl font-bold text-[#0B1F3A] mt-1">
                  {analytics.jobScans}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Pro upgrades</p>
                <p className="font-mono text-xl font-bold text-[#0B1F3A] mt-1">
                  {analytics.upgrades}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Account Settings / Delete Account */}
        <div className="rounded-xl border border-red-200 bg-red-50/40 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-red-900">Delete my account</h3>
            <p className="text-xs text-red-700 mt-0.5">
              Permanently remove your account, subscription status, and all saved resumes from our database.
            </p>
          </div>
          <button
            type="button"
            onClick={onDeleteAccount}
            className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Delete my account
          </button>
        </div>
      </div>
    </section>
  );
}
