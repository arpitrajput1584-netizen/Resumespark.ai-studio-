import { ArrowLeft } from 'lucide-react';

interface AboutProps {
  onBack: () => void;
}

export function About({ onBack }: AboutProps) {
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
          About ResumeSpark
        </h1>
        <p className="text-xs text-slate-500 mb-8">Clear resumes, truthful experience</p>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <p>
            ResumeSpark was built to solve a major frustration in modern job hunting: applicant tracking systems (ATS) rejecting qualified candidates because of complex formatting, while generic AI tools invent false metrics and fake numbers.
          </p>
          <p>
            We believe your career history should speak for itself. ResumeSpark helps you structure your real background into a clean, single-column ATS-friendly format, refines your bullet points with strong action verbs, and compares your experience against job postings without making anything up.
          </p>
          <h2 className="font-display text-lg font-semibold text-[#0B1F3A] pt-4">Our Core Principles</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Truthful AI:</strong> We never invent fake percentages or achievements. We highlight where you can add your own real metrics.</li>
            <li><strong>ATS Compatibility:</strong> Single-column layouts, standard headings, and clean structure that automated screening software reads accurately.</li>
            <li><strong>Privacy First:</strong> Your resume data is encrypted and securely stored only for your access.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
