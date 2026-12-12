import {
  ArrowLeft,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Edit3,
  Plus,
  SearchCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { ImprovedResume, UserProfile } from '../types/resume.ts';
import { downloadResumePdf } from '../utils/pdfExport.ts';
import { formatImprovedResumeAsText } from '../utils/resumeText.ts';

interface ResumeResultProps {
  resume: ImprovedResume;
  onUpdateResume: (next: ImprovedResume) => void;
  onBackToBuilder: () => void;
  onOpenJobMatch: () => void;
  onSaveResume: () => Promise<void>;
  user: UserProfile | null;
  isSaving: boolean;
  saveSuccessMessage: string | null;
}

export function ResumeResult({
  resume,
  onUpdateResume,
  onBackToBuilder,
  onOpenJobMatch,
  onSaveResume,
  user,
  isSaving,
  saveSuccessMessage,
}: ResumeResultProps) {
  const [editingSection, setEditingSection] = useState<
    null | 'header' | 'summary' | `job-${number}` | 'education' | 'skills'
  >(null);
  const [copied, setCopied] = useState(false);
  const [newSkillText, setNewSkillText] = useState('');

  const handleCopy = async () => {
    const text = formatImprovedResumeAsText(resume);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownloadPdf = () => {
    downloadResumePdf(resume);
  };

  const updateJobField = (
    jobIndex: number,
    field: 'company' | 'role' | 'dates',
    value: string,
  ) => {
    const nextJobs = resume.workHistory.map((job, idx) =>
      idx === jobIndex ? { ...job, [field]: value } : job,
    );
    onUpdateResume({ ...resume, workHistory: nextJobs });
  };

  const updateBullet = (jobIndex: number, bulletIndex: number, value: string) => {
    const nextJobs = resume.workHistory.map((job, idx) => {
      if (idx !== jobIndex) return job;
      const bullets = job.bullets.map((b, bIdx) => (bIdx === bulletIndex ? value : b));
      return { ...job, bullets };
    });
    onUpdateResume({ ...resume, workHistory: nextJobs });
  };

  const addBullet = (jobIndex: number) => {
    const nextJobs = resume.workHistory.map((job, idx) =>
      idx === jobIndex ? { ...job, bullets: [...job.bullets, ''] } : job,
    );
    onUpdateResume({ ...resume, workHistory: nextJobs });
  };

  const removeBullet = (jobIndex: number, bulletIndex: number) => {
    const nextJobs = resume.workHistory.map((job, idx) => {
      if (idx !== jobIndex) return job;
      return { ...job, bullets: job.bullets.filter((_, bIdx) => bIdx !== bulletIndex) };
    });
    onUpdateResume({ ...resume, workHistory: nextJobs });
  };

  const updateEduField = (
    eduIndex: number,
    field: 'school' | 'degree' | 'dates' | 'details',
    value: string,
  ) => {
    const nextEdu = resume.education.map((edu, idx) =>
      idx === eduIndex ? { ...edu, [field]: value } : edu,
    );
    onUpdateResume({ ...resume, education: nextEdu });
  };

  const addSkill = () => {
    const trimmed = newSkillText.trim();
    if (!trimmed) return;
    if (!resume.skills.includes(trimmed)) {
      onUpdateResume({ ...resume, skills: [...resume.skills, trimmed] });
    }
    setNewSkillText('');
  };

  const removeSkill = (skillIdx: number) => {
    onUpdateResume({
      ...resume,
      skills: resume.skills.filter((_, idx) => idx !== skillIdx),
    });
  };

  return (
    <section className="bg-slate-50 min-h-[calc(100vh-4rem)] py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Action Toolbar */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToBuilder}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Edit inputs</span>
            </button>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500">
              Replace any <span className="font-mono text-[#0B1F3A]">[X%]</span> placeholders with
              your real metrics
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSaveResume}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <BookmarkCheck className="h-4 w-4 text-[#1D4ED8]" />
              <span>
                {isSaving
                  ? 'Saving...'
                  : saveSuccessMessage
                    ? saveSuccessMessage
                    : user
                      ? 'Save changes'
                      : 'Sign up to save'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenJobMatch}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SearchCheck className="h-4 w-4 text-[#1D4ED8]" />
              <span>Match to job posting</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Copied text</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-slate-600" />
                  <span>Copy text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132F56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* One-Column ATS Resume Sheet */}
        <article className="mx-auto max-w-[780px] rounded-xl border border-slate-200 bg-white p-6 sm:p-12 shadow-sm">
          {/* Header Section */}
          <div className="border-b-2 border-[#0B1F3A] pb-5 mb-7">
            <div className="flex items-start justify-between gap-4">
              {editingSection === 'header' ? (
                <div className="w-full space-y-3">
                  <input
                    type="text"
                    value={resume.fullName}
                    onChange={(e) => onUpdateResume({ ...resume, fullName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-display text-xl font-bold text-[#0B1F3A]"
                    placeholder="Full Name"
                  />
                  <input
                    type="text"
                    value={resume.targetJobTitle}
                    onChange={(e) => onUpdateResume({ ...resume, targetJobTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#1D4ED8]"
                    placeholder="Target Job Title"
                  />
                  <input
                    type="text"
                    value={resume.contactInfo}
                    onChange={(e) => onUpdateResume({ ...resume, contactInfo: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600"
                    placeholder="City, State · Email · Phone"
                  />
                  <button
                    type="button"
                    onClick={() => setEditingSection(null)}
                    className="rounded-lg bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Done editing
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                      {resume.fullName}
                    </h1>
                    {resume.targetJobTitle && (
                      <p className="mt-1 text-base font-semibold text-[#1D4ED8]">
                        {resume.targetJobTitle}
                      </p>
                    )}
                    {resume.contactInfo && (
                      <p className="mt-1.5 text-sm text-slate-600">{resume.contactInfo}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingSection('header')}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A] cursor-pointer shrink-0"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Summary Section */}
          <div className="mb-7">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-3">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                Professional Summary
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingSection(editingSection === 'summary' ? null : 'summary')
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{editingSection === 'summary' ? 'Done' : 'Edit'}</span>
              </button>
            </div>
            {editingSection === 'summary' ? (
              <textarea
                rows={4}
                value={resume.summary}
                onChange={(e) => onUpdateResume({ ...resume, summary: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-800 leading-relaxed focus:border-[#1D4ED8] focus:outline-none"
              />
            ) : (
              <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                {resume.summary}
              </p>
            )}
          </div>

          {/* Work Experience Section */}
          <div className="mb-7">
            <div className="border-b border-slate-200 pb-1.5 mb-4">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                Work Experience
              </h2>
            </div>

            <div className="space-y-6">
              {resume.workHistory.map((job, jobIdx) => {
                const isEditing = editingSection === `job-${jobIdx}`;
                return (
                  <div key={job.id}>
                    <div className="flex items-start justify-between gap-4">
                      {isEditing ? (
                        <div className="w-full space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input
                              type="text"
                              value={job.role}
                              onChange={(e) => updateJobField(jobIdx, 'role', e.target.value)}
                              placeholder="Role"
                              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900"
                            />
                            <input
                              type="text"
                              value={job.company}
                              onChange={(e) => updateJobField(jobIdx, 'company', e.target.value)}
                              placeholder="Company"
                              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                            />
                            <input
                              type="text"
                              value={job.dates}
                              onChange={(e) => updateJobField(jobIdx, 'dates', e.target.value)}
                              placeholder="Dates"
                              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700"
                            />
                          </div>

                          <div className="space-y-2">
                            {job.bullets.map((bullet, bIdx) => (
                              <div key={bIdx} className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={bullet}
                                  onChange={(e) => updateBullet(jobIdx, bIdx, e.target.value)}
                                  className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeBullet(jobIdx, bIdx)}
                                  aria-label="Remove bullet"
                                  className="mt-1.5 p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => addBullet(jobIdx)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add bullet</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSection(null)}
                              className="rounded-md bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                            >
                              Done editing
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                              <h3 className="text-base font-semibold text-[#0B1F3A]">
                                {job.role}
                                {job.company ? (
                                  <span className="font-normal text-slate-600">
                                    {' '}
                                    · {job.company}
                                  </span>
                                ) : null}
                              </h3>
                              {job.dates && (
                                <span className="font-mono text-xs text-slate-500 shrink-0">
                                  {job.dates}
                                </span>
                              )}
                            </div>

                            <ul className="mt-2.5 space-y-1.5 list-disc pl-5 text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                              {job.bullets.map((bullet, bIdx) => (
                                <li key={bIdx}>{bullet}</li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEditingSection(`job-${jobIdx}`)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A] cursor-pointer shrink-0"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Education Section */}
          {resume.education.length > 0 && (
            <div className="mb-7">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-3">
                <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                  Education
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingSection(editingSection === 'education' ? null : 'education')
                  }
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{editingSection === 'education' ? 'Done' : 'Edit'}</span>
                </button>
              </div>

              {editingSection === 'education' ? (
                <div className="space-y-3">
                  {resume.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => updateEduField(idx, 'degree', e.target.value)}
                        placeholder="Degree"
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        value={edu.school}
                        onChange={(e) => updateEduField(idx, 'school', e.target.value)}
                        placeholder="School"
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        value={edu.dates}
                        onChange={(e) => updateEduField(idx, 'dates', e.target.value)}
                        placeholder="Dates"
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {resume.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                    >
                      <div>
                        <p className="text-sm sm:text-[15px] font-semibold text-[#0B1F3A]">
                          {edu.degree}
                          {edu.school ? (
                            <span className="font-normal text-slate-600"> · {edu.school}</span>
                          ) : null}
                        </p>
                        {edu.details && (
                          <p className="text-xs text-slate-600 mt-0.5">{edu.details}</p>
                        )}
                      </div>
                      {edu.dates && (
                        <span className="font-mono text-xs text-slate-500 shrink-0">
                          {edu.dates}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Skills Section */}
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-3">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                Skills
              </h2>
              <button
                type="button"
                onClick={() => setEditingSection(editingSection === 'skills' ? null : 'skills')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{editingSection === 'skills' ? 'Done' : 'Edit'}</span>
              </button>
            </div>

            {editingSection === 'skills' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(idx)}
                        aria-label={`Remove ${skill}`}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSkillText}
                    onChange={(e) => setNewSkillText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a skill..."
                    className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="rounded-md bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                {resume.skills.join(' · ')}
              </p>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
