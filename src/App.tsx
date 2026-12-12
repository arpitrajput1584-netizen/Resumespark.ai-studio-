import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { About } from './components/About.tsx';
import { AuthModal, type AuthModalMode } from './components/AuthModal.tsx';
import { Contact } from './components/Contact.tsx';
import { HelpCenter } from './components/HelpCenter.tsx';
import { JobMatchTool } from './components/JobMatchTool.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { Navbar, type AppView } from './components/Navbar.tsx';
import { PrivacyPolicy } from './components/PrivacyPolicy.tsx';
import { ResumeBuilder } from './components/ResumeBuilder.tsx';
import { ResumeResult } from './components/ResumeResult.tsx';
import { SavedResumesView } from './components/SavedResumesView.tsx';
import { TermsOfService } from './components/TermsOfService.tsx';
import { UpgradeModal } from './components/UpgradeModal.tsx';
import type {
  ImprovedResume,
  JobMatchResult,
  ResumeInput,
  SavedResumeRecord,
  SuggestedAddition,
  UserProfile,
} from './types/resume.ts';
import { formatDraftInputAsText, formatImprovedResumeAsText } from './utils/resumeText.ts';

const DRAFT_STORAGE_KEY = 'resumespark_draft_v1';

function createEmptyInput(): ResumeInput {
  return {
    fullName: '',
    targetJobTitle: '',
    yearsExperience: '',
    contactInfo: '',
    workHistory: [
      {
        id: `job-${Date.now()}`,
        company: '',
        role: '',
        dates: '',
        bullets: '',
      },
    ],
    education: [
      {
        id: `edu-${Date.now()}`,
        school: '',
        degree: '',
        dates: '',
        details: '',
      },
    ],
    skills: '',
  };
}

function createSampleInput(): ResumeInput {
  return {
    fullName: 'Jordan Rivera',
    targetJobTitle: 'Customer Success Manager',
    yearsExperience: '5 years',
    contactInfo: 'Austin, TX · jordan.rivera@email.com · (555) 234-8910',
    workHistory: [
      {
        id: 'sample-job-1',
        company: 'Northstar Cloud',
        role: 'Senior Customer Support Specialist',
        dates: 'Mar 2022 – Present',
        bullets:
          'Handled onboarding calls for new small and mid-sized business customers\nAnswered daily support tickets in Zendesk and helped resolve billing or setup issues\nBuilt internal help articles and trained new support reps on CRM workflows\nWorked with account managers on customer renewals and product feedback',
      },
      {
        id: 'sample-job-2',
        company: 'Harborline Retail Tech',
        role: 'Client Onboarding Coordinator',
        dates: 'Jun 2020 – Feb 2022',
        bullets:
          'Set up store accounts and walked owners through software basics\nTracked open setup tasks in spreadsheets and followed up over email\nCollected feature requests to share with the product team',
      },
    ],
    education: [
      {
        id: 'sample-edu-1',
        school: 'University of Texas at Austin',
        degree: 'B.A. in Communication Studies',
        dates: '2016 – 2020',
      },
    ],
    skills:
      'Client Onboarding, Zendesk, Salesforce, Account Renewals, Training Documentation, Excel, Cross-functional Communication',
  };
}

function loadInitialDraft(): ResumeInput {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createEmptyInput();
    const parsed = JSON.parse(raw) as Partial<ResumeInput>;
    if (!parsed || !Array.isArray(parsed.workHistory)) return createEmptyInput();
    return {
      fullName: parsed.fullName || '',
      targetJobTitle: parsed.targetJobTitle || '',
      yearsExperience: parsed.yearsExperience || '',
      contactInfo: parsed.contactInfo || '',
      workHistory:
        parsed.workHistory.length > 0 ? parsed.workHistory : createEmptyInput().workHistory,
      education:
        Array.isArray(parsed.education) && parsed.education.length > 0
          ? parsed.education
          : createEmptyInput().education,
      skills: parsed.skills || '',
    };
  } catch {
    return createEmptyInput();
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [draftInput, setDraftInput] = useState<ResumeInput>(() => loadInitialDraft());
  const [improvedResume, setImprovedResume] = useState<ImprovedResume | null>(null);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);

  // Auth & account state (bearer token strictly held in React memory)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [guestGenerationsLeft, setGuestGenerationsLeft] = useState(1);
  const [guestScansLeft, setGuestScansLeft] = useState(1);
  const [savedResumes, setSavedResumes] = useState<SavedResumeRecord[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [analytics, setAnalytics] = useState<{
    visits: number;
    signups: number;
    generations: number;
    jobScans: number;
    upgrades: number;
  } | null>(null);

  // AI generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generateLimitReached, setGenerateLimitReached] = useState(false);

  // Saving state
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Job match state
  const [jobDescription, setJobDescription] = useState('');
  const [jobMatchResult, setJobMatchResult] = useState<JobMatchResult | null>(null);
  const [isScanningJob, setIsScanningJob] = useState(false);
  const [jobScanError, setJobScanError] = useState<string | null>(null);
  const [jobScanLimitReached, setJobScanLimitReached] = useState(false);

  // Modals & banners
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  // Persist non-sensitive resume draft text locally so user input is never lost
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftInput));
    } catch {
      // Ignore storage quota errors
    }
  }, [draftInput]);

  // Initial quota check, visit tracking, and password-reset URL detection
  useEffect(() => {
    void fetch('/api/analytics/visit', { method: 'POST' }).catch(() => {});

    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data: { guest?: { generationsRemaining: number; jobScansRemaining: number } }) => {
        if (data.guest) {
          setGuestGenerationsLeft(data.guest.generationsRemaining);
          setGuestScansLeft(data.guest.jobScansRemaining);
        }
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('reset_token');
    if (tokenParam && /^[a-f0-9]{64}$/.test(tokenParam)) {
      setResetToken(tokenParam);
      setAuthModalMode('reset');
      setAuthModalOpen(true);
      window.history.replaceState({}, '', window.location.pathname);
    }

    const checkoutStatus = params.get('checkout');
    if (checkoutStatus === 'canceled') {
      setBannerNotice('Checkout was canceled. Your account was not charged.');
      window.history.replaceState({}, '', window.location.pathname);
    } else if (checkoutStatus === 'success') {
      setBannerNotice(
        'Payment completed! Log in to your account to refresh your Pro plan status.',
      );
    }
  }, []);

  const fetchAccountData = async (token: string) => {
    setLoadingResumes(true);
    try {
      const [resumesRes, analyticsRes] = await Promise.all([
        fetch('/api/resumes', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/analytics/summary', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (resumesRes.ok) {
        const data = (await resumesRes.json()) as { resumes: SavedResumeRecord[] };
        setSavedResumes(data.resumes || []);
      }
      if (analyticsRes.ok) {
        const data = (await analyticsRes.json()) as {
          summary: {
            visits: number;
            signups: number;
            generations: number;
            jobScans: number;
            upgrades: number;
          };
        };
        setAnalytics(data.summary);
      }
    } catch {
      // Ignore transient fetch errors
    } finally {
      setLoadingResumes(false);
    }
  };

  const handleAuthenticated = async (authenticatedUser: UserProfile, token: string) => {
    setUser(authenticatedUser);
    setAuthToken(token);

    // Check if returning from Stripe Checkout
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    if (params.get('checkout') === 'success' && sessionId) {
      try {
        const verifyRes = await fetch('/api/billing/verify-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ sessionId }),
        });
        const verifyData = (await verifyRes.json()) as { user?: UserProfile };
        if (verifyRes.ok && verifyData.user) {
          setUser(verifyData.user);
          setBannerNotice('Welcome to ResumeSpark Pro! Unlimited generations and scans are active.');
        }
      } catch {
        // Ignore
      }
      window.history.replaceState({}, '', window.location.pathname);
    }

    // If user already generated an improved resume as a guest, save it right away
    if (improvedResume && draftInput.fullName.trim()) {
      try {
        const saveRes = await fetch('/api/resumes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id: activeResumeId ?? undefined,
            input: draftInput,
            improved: improvedResume,
            lastJobMatch: jobMatchResult,
          }),
        });
        if (saveRes.ok) {
          const savedData = (await saveRes.json()) as { resume: SavedResumeRecord };
          setActiveResumeId(savedData.resume.id);
          setSaveSuccessMessage('Saved to account');
          setTimeout(() => setSaveSuccessMessage(null), 2500);
        }
      } catch {
        // Ignore
      }
    }

    await fetchAccountData(token);
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    setSavedResumes([]);
    setAnalytics(null);
    setActiveResumeId(null);
    setActiveView('landing');
  };

  const handleScrollToSection = (sectionId: string) => {
    if (activeView !== 'landing') {
      setActiveView('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGenerateResume = async () => {
    setIsGenerating(true);
    setGenerateError(null);
    setGenerateLimitReached(false);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/resume/improve', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          input: draftInput,
          resumeId: activeResumeId ?? undefined,
        }),
      });

      const data = (await res.json()) as {
        improved?: ImprovedResume;
        user?: UserProfile | null;
        guest?: { generationsRemaining: number; jobScansRemaining: number } | null;
        savedResume?: SavedResumeRecord | null;
        code?: string;
        error?: string;
      };

      if (!res.ok || !data.improved) {
        setGenerateError(
          data.error ||
            'Something went wrong while improving your resume. Your inputs have been kept safe—please try again.',
        );
        setGenerateLimitReached(data.code === 'LIMIT_REACHED');
        setIsGenerating(false);
        return;
      }

      setImprovedResume(data.improved);
      if (data.user) setUser(data.user);
      if (data.guest) {
        setGuestGenerationsLeft(data.guest.generationsRemaining);
        setGuestScansLeft(data.guest.jobScansRemaining);
      }
      if (data.savedResume) {
        setActiveResumeId(data.savedResume.id);
        if (authToken) void fetchAccountData(authToken);
      }

      setActiveView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setGenerateError(
        'Could not reach the AI service right now. All of your inputs are safe—please try again.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurrentResume = async () => {
    if (!user || !authToken) {
      setAuthModalMode('signup');
      setAuthModalOpen(true);
      return;
    }

    setIsSaving(true);
    setSaveSuccessMessage(null);
    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          id: activeResumeId ?? undefined,
          input: draftInput,
          improved: improvedResume,
          lastJobMatch: jobMatchResult,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { resume: SavedResumeRecord };
        setActiveResumeId(data.resume.id);
        setSaveSuccessMessage('Saved!');
        setTimeout(() => setSaveSuccessMessage(null), 2500);
        void fetchAccountData(authToken);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleScanJobDescription = async () => {
    setIsScanningJob(true);
    setJobScanError(null);
    setJobScanLimitReached(false);

    const resumeText = improvedResume
      ? formatImprovedResumeAsText(improvedResume)
      : formatDraftInputAsText(draftInput);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/resume/job-match', {
        method: 'POST',
        headers,
        body: JSON.stringify({ resumeText, jobDescription }),
      });

      const data = (await res.json()) as {
        result?: JobMatchResult;
        user?: UserProfile | null;
        guest?: { generationsRemaining: number; jobScansRemaining: number } | null;
        code?: string;
        error?: string;
      };

      if (!res.ok || !data.result) {
        setJobScanError(data.error || 'Could not scan that job description. Please try again.');
        setJobScanLimitReached(data.code === 'LIMIT_REACHED');
        setIsScanningJob(false);
        return;
      }

      setJobMatchResult(data.result);
      if (data.user) setUser(data.user);
      if (data.guest) {
        setGuestGenerationsLeft(data.guest.generationsRemaining);
        setGuestScansLeft(data.guest.jobScansRemaining);
      }
    } catch {
      setJobScanError('Could not connect to the scanning service. Please try again.');
    } finally {
      setIsScanningJob(false);
    }
  };

  const handleApplySuggestion = (addition: SuggestedAddition) => {
    if (!improvedResume) return;

    if (addition.section === 'Skills') {
      const incomingSkills = addition.suggestion
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const merged = Array.from(new Set([...improvedResume.skills, ...incomingSkills]));
      setImprovedResume({ ...improvedResume, skills: merged });
      return;
    }

    if (addition.section === 'Summary') {
      setImprovedResume({
        ...improvedResume,
        summary: `${improvedResume.summary.trim()} ${addition.suggestion.trim()}`.trim(),
      });
      return;
    }

    if (improvedResume.workHistory.length > 0) {
      const updatedHistory = improvedResume.workHistory.map((job, idx) =>
        idx === 0 ? { ...job, bullets: [...job.bullets, addition.suggestion] } : job,
      );
      setImprovedResume({ ...improvedResume, workHistory: updatedHistory });
    }
  };

  const handleAddMissingKeywordToSkills = (keyword: string) => {
    if (!improvedResume) return;
    if (!improvedResume.skills.includes(keyword)) {
      setImprovedResume({
        ...improvedResume,
        skills: [...improvedResume.skills, keyword],
      });
    }
  };

  const handleOpenSavedResume = (record: SavedResumeRecord) => {
    setActiveResumeId(record.id);
    setDraftInput(record.input);
    setImprovedResume(record.improved);
    setJobMatchResult(record.lastJobMatch ?? null);
    setActiveView(record.improved ? 'result' : 'builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSavedResume = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/resumes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setSavedResumes((prev) => prev.filter((item) => item.id !== id));
      if (activeResumeId === id) {
        setActiveResumeId(null);
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (!authToken) return;
    if (
      !window.confirm(
        'Are you sure you want to delete your account? All saved resumes and account data will be permanently removed.',
      )
    ) {
      return;
    }
    try {
      const res = await fetch('/api/auth/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        handleLogout();
        setBannerNotice('Your account and saved data have been permanently deleted.');
      }
    } catch {
      // Ignore
    }
  };

  const handleStartNewResume = () => {
    setActiveResumeId(null);
    setDraftInput(createEmptyInput());
    setImprovedResume(null);
    setJobMatchResult(null);
    setGenerateError(null);
    setActiveView('builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar
        activeView={activeView}
        user={user}
        hasResult={Boolean(improvedResume)}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onScrollToSection={handleScrollToSection}
        onOpenAuth={(mode) => {
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      {bannerNotice && (
        <div className="bg-[#0B1F3A] text-white border-b border-blue-900">
          <div className="mx-auto max-w-6xl px-4 py-2.5 sm:px-6 flex items-center justify-between gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
              <span>{bannerNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerNotice(null)}
              aria-label="Dismiss notification"
              className="text-blue-200 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {activeView === 'landing' && (
          <LandingPage
            user={user}
            onStartFreeTrial={() => {
              setActiveView('builder');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAuth={(mode) => {
              setAuthModalMode(mode);
              setAuthModalOpen(true);
            }}
            onStartUpgrade={() => setUpgradeModalOpen(true)}
            onOpenAbout={() => {
              setActiveView('about');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenContact={() => {
              setActiveView('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => {
              setActiveView('help');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPrivacy={() => {
              setActiveView('privacy');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenTerms={() => {
              setActiveView('terms');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'about' && (
          <About
            onBack={() => {
              setActiveView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'contact' && (
          <Contact
            onBack={() => {
              setActiveView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'help' && (
          <HelpCenter
            onBack={() => {
              setActiveView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'privacy' && (
          <PrivacyPolicy
            onBack={() => {
              setActiveView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'terms' && (
          <TermsOfService
            onBack={() => {
              setActiveView('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'builder' && (
          <ResumeBuilder
            input={draftInput}
            onChange={setDraftInput}
            onSubmit={handleGenerateResume}
            isGenerating={isGenerating}
            errorMessage={generateError}
            limitReached={generateLimitReached}
            user={user}
            guestGenerationsLeft={guestGenerationsLeft}
            onOpenUpgrade={() => setUpgradeModalOpen(true)}
            onFillSample={() => {
              setDraftInput(createSampleInput());
              setGenerateError(null);
            }}
            onResetForm={() => {
              setActiveResumeId(null);
              setDraftInput(createEmptyInput());
              setGenerateError(null);
            }}
          />
        )}

        {activeView === 'result' && improvedResume && (
          <ResumeResult
            resume={improvedResume}
            onUpdateResume={setImprovedResume}
            onBackToBuilder={() => {
              setActiveView('builder');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenJobMatch={() => {
              setActiveView('job-match');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSaveResume={handleSaveCurrentResume}
            user={user}
            isSaving={isSaving}
            saveSuccessMessage={saveSuccessMessage}
          />
        )}

        {activeView === 'job-match' && (
          <JobMatchTool
            improvedResume={improvedResume}
            draftInput={draftInput}
            jobDescription={jobDescription}
            onJobDescriptionChange={setJobDescription}
            matchResult={jobMatchResult}
            isScanning={isScanningJob}
            errorMessage={jobScanError}
            limitReached={jobScanLimitReached}
            user={user}
            guestScansLeft={guestScansLeft}
            onScan={handleScanJobDescription}
            onApplySuggestion={handleApplySuggestion}
            onAddMissingKeywordToSkills={handleAddMissingKeywordToSkills}
            onOpenUpgrade={() => setUpgradeModalOpen(true)}
            onBackToResultOrBuilder={() => {
              setActiveView(improvedResume ? 'result' : 'builder');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'saved' && (
          <SavedResumesView
            user={user}
            resumes={savedResumes}
            analytics={analytics}
            isLoading={loadingResumes}
            onOpenAuth={(mode) => {
              setAuthModalMode(mode);
              setAuthModalOpen(true);
            }}
            onOpenResume={handleOpenSavedResume}
            onDeleteResume={handleDeleteSavedResume}
            onCreateNew={handleStartNewResume}
            onOpenUpgrade={() => setUpgradeModalOpen(true)}
            onDeleteAccount={handleDeleteAccount}
          />
        )}
      </div>

      <AuthModal
        isOpen={authModalOpen}
        mode={authModalMode}
        resetToken={resetToken}
        onClose={() => setAuthModalOpen(false)}
        onModeChange={setAuthModalMode}
        onAuthenticated={handleAuthenticated}
      />

      <UpgradeModal
        isOpen={upgradeModalOpen}
        user={user}
        authToken={authToken}
        onClose={() => setUpgradeModalOpen(false)}
        onOpenAuth={() => {
          setAuthModalMode('signup');
          setAuthModalOpen(true);
        }}
      />
    </div>
  );
}
