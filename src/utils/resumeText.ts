import type { ImprovedResume, ResumeInput } from '../types/resume.ts';

export function formatImprovedResumeAsText(resume: ImprovedResume): string {
  const lines: string[] = [];

  lines.push(resume.fullName.toUpperCase());
  if (resume.targetJobTitle) lines.push(resume.targetJobTitle);
  if (resume.contactInfo) lines.push(resume.contactInfo);
  lines.push('');

  if (resume.summary.trim()) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push(resume.summary.trim());
    lines.push('');
  }

  if (resume.workHistory.length > 0) {
    lines.push('WORK EXPERIENCE');
    for (const job of resume.workHistory) {
      const header = [job.role, job.company, job.dates].filter(Boolean).join(' | ');
      lines.push(header);
      for (const bullet of job.bullets) {
        lines.push(`- ${bullet}`);
      }
      lines.push('');
    }
  }

  if (resume.education.length > 0) {
    lines.push('EDUCATION');
    for (const edu of resume.education) {
      const header = [edu.degree, edu.school, edu.dates].filter(Boolean).join(' | ');
      lines.push(header);
      if (edu.details) lines.push(edu.details);
    }
    lines.push('');
  }

  if (resume.skills.length > 0) {
    lines.push('SKILLS');
    lines.push(resume.skills.join(', '));
  }

  return lines.join('\n').trim();
}

export function formatDraftInputAsText(input: ResumeInput): string {
  const lines: string[] = [];
  if (input.fullName) lines.push(input.fullName);
  if (input.targetJobTitle) lines.push(`Target Role: ${input.targetJobTitle}`);
  if (input.yearsExperience) lines.push(`Experience: ${input.yearsExperience}`);
  if (input.contactInfo) lines.push(input.contactInfo);
  lines.push('');

  for (const job of input.workHistory) {
    if (!job.company && !job.role && !job.bullets) continue;
    lines.push([job.role, job.company, job.dates].filter(Boolean).join(' | '));
    if (job.bullets) lines.push(job.bullets);
    lines.push('');
  }

  for (const edu of input.education) {
    if (!edu.school && !edu.degree) continue;
    lines.push([edu.degree, edu.school, edu.dates].filter(Boolean).join(' | '));
  }

  if (input.skills) {
    lines.push('');
    lines.push(`Skills: ${input.skills}`);
  }

  return lines.join('\n').trim();
}
