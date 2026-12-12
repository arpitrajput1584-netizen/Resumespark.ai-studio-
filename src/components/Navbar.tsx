import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/resume.ts';

export type AppView = 'landing' | 'builder' | 'result' | 'job-match' | 'saved' | 'privacy' | 'terms' | 'about' | 'contact' | 'help';

interface NavbarProps {
  activeView: AppView;
  user: UserProfile | null;
  hasResult: boolean;
  onNavigate: (view: AppView) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

export function Navbar({
  activeView,
  user,
  hasResult,
  onNavigate,
  onScrollToSection,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  const handleAnchor = (sectionId: string) => {
    setMobileOpen(false);
    onScrollToSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('landing')}
          className="font-display text-lg font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          ResumeSpark
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {activeView === 'landing' ? (
            <>
              <button
                type="button"
                onClick={() => handleAnchor('how-it-works')}
                className="hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => handleAnchor('pricing')}
                className="hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pricing
              </button>
              <button
                type="button"
                onClick={() => handleLink('builder')}
                className="hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Resume Builder
              </button>
              <button
                type="button"
                onClick={() => handleLink('job-match')}
                className="hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Job Match
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleLink('builder')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'builder'
                    ? 'text-[#0B1F3A] font-semibold underline underline-offset-4'
                    : 'hover:text-[#0B1F3A] hover:underline underline-offset-4'
                }`}
              >
                Resume Builder
              </button>
              {hasResult && (
                <button
                  type="button"
                  onClick={() => handleLink('result')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeView === 'result'
                      ? 'text-[#0B1F3A] font-semibold underline underline-offset-4'
                      : 'hover:text-[#0B1F3A] hover:underline underline-offset-4'
                  }`}
                >
                  Result
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLink('job-match')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'job-match'
                    ? 'text-[#0B1F3A] font-semibold underline underline-offset-4'
                    : 'hover:text-[#0B1F3A] hover:underline underline-offset-4'
                }`}
              >
                Job Match
              </button>
              <button
                type="button"
                onClick={() => handleLink('saved')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'saved'
                    ? 'text-[#0B1F3A] font-semibold underline underline-offset-4'
                    : 'hover:text-[#0B1F3A] hover:underline underline-offset-4'
                }`}
              >
                Saved Resumes
              </button>
            </>
          )}

          {!user ? (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log in
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className="hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log out
            </button>
          )}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleLink('saved')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#132F56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user.plan === 'pro' ? 'My Resumes (Pro)' : 'My Resumes'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleLink('builder')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#132F56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start free trial
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLink('builder')}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Resume Builder
          </button>
          {hasResult && (
            <button
              type="button"
              onClick={() => handleLink('result')}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Improved Resume
            </button>
          )}
          <button
            type="button"
            onClick={() => handleLink('job-match')}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Job Match Tool
          </button>
          <button
            type="button"
            onClick={() => handleLink('saved')}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Saved Resumes
          </button>
          {activeView === 'landing' && (
            <button
              type="button"
              onClick={() => handleAnchor('pricing')}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Pricing
            </button>
          )}
          <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
              >
                Log out ({user.name})
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => handleLink('builder')}
                  className="flex-1 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-medium text-white"
                >
                  Start free trial
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
