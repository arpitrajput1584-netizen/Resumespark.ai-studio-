import { GoogleGenAI, Type } from '@google/genai';
import type { ImprovedResume, JobMatchResult, ResumeInput } from '../src/types/resume.ts';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateImprovedResume(input: ResumeInput): Promise<ImprovedResume> {
  const ai = getClient();

  const prompt = [
    `Target Job Title: ${input.targetJobTitle}`,
    `Full Name: ${input.fullName}`,
    `Years of Experience: ${input.yearsExperience || 'Not specified'}`,
    `Contact Info: ${input.contactInfo || 'Not provided'}`,
    '',
    'Work History:',
    ...input.workHistory.map((job, idx) => {
      return [
        `Job ${idx + 1}:`,
        `Company: ${job.company}`,
        `Role: ${job.role}`,
        `Dates: ${job.dates}`,
        `Original Bullet Points:\n${job.bullets}`,
        '',
      ].join('\n');
    }),
    'Education:',
    ...input.education.map(
      (edu, idx) =>
        `Education ${idx + 1}: ${edu.degree} at ${edu.school} (${edu.dates})${edu.details ? ` - ${edu.details}` : ''}`,
    ),
    '',
    `Skills: ${input.skills}`,
  ].join('\n');

  const systemInstruction = [
    'You are an expert ATS resume writer helping a job seeker get more interviews.',
    'Rewrite these work experience bullets using strong action verbs, quantified results where possible, and keyword matching for the target job. Keep every claim truthful; if a metric is missing, suggest a placeholder like [X%] instead of inventing one.',
    'Also write a concise 2-3 sentence professional summary tailored to the target job title and real background, and organize their stated skills cleanly for ATS scanning (without inventing fake tools or degrees).',
    'Preserve company names, roles, dates, and education accurately. Return crisp, plain-text bullet strings without leading bullet symbols.',
  ].join(' ');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullName: { type: Type.STRING },
          targetJobTitle: { type: Type.STRING },
          contactInfo: { type: Type.STRING },
          summary: { type: Type.STRING },
          workHistory: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                company: { type: Type.STRING },
                role: { type: Type.STRING },
                dates: { type: Type.STRING },
                bullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['company', 'role', 'dates', 'bullets'],
            },
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                school: { type: Type.STRING },
                degree: { type: Type.STRING },
                dates: { type: Type.STRING },
                details: { type: Type.STRING },
              },
              required: ['school', 'degree', 'dates'],
            },
          },
          skills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['fullName', 'targetJobTitle', 'summary', 'workHistory', 'education', 'skills'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The AI service returned an empty response. Please try again.');
  }

  const parsed = JSON.parse(rawText) as Omit<ImprovedResume, 'workHistory' | 'education'> & {
    workHistory: Array<{ company: string; role: string; dates: string; bullets: string[] }>;
    education: Array<{ school: string; degree: string; dates: string; details?: string }>;
  };

  return {
    fullName: parsed.fullName || input.fullName,
    targetJobTitle: parsed.targetJobTitle || input.targetJobTitle,
    contactInfo: parsed.contactInfo ?? input.contactInfo ?? '',
    summary: parsed.summary || '',
    workHistory: (parsed.workHistory || []).map((job, idx) => ({
      id: input.workHistory[idx]?.id || `job-${idx + 1}`,
      company: job.company,
      role: job.role,
      dates: job.dates,
      bullets: Array.isArray(job.bullets) ? job.bullets.filter((b) => typeof b === 'string' && b.trim()) : [],
    })),
    education: (parsed.education || []).map((edu, idx) => ({
      id: input.education[idx]?.id || `edu-${idx + 1}`,
      school: edu.school,
      degree: edu.degree,
      dates: edu.dates,
      details: edu.details || '',
    })),
    skills: Array.isArray(parsed.skills) ? parsed.skills.filter((s) => typeof s === 'string' && s.trim()) : [],
  };
}

export async function analyzeJobMatch(
  resumeText: string,
  jobDescription: string,
): Promise<JobMatchResult> {
  const ai = getClient();

  const prompt = [
    'CURRENT RESUME:',
    resumeText,
    '',
    'TARGET JOB DESCRIPTION:',
    jobDescription,
  ].join('\n');

  const systemInstruction = [
    'You are an ATS and hiring specialist.',
    'Compare the resume against the job description in plain, friendly language.',
    'Identify important keywords, tools, and qualifications from the job description that already appear in the resume (matchedKeywords), and important ones that are missing (missingKeywords).',
    'Provide 3 to 6 concrete, truthful suggested additions (suggestedAdditions) showing which section to update (Skills, Summary, or Experience), the exact suggested text (using placeholders like [X%] if a metric is needed, never inventing fake facts), and a short friendly reason why it helps.',
  ].join(' ');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          jobTitleDetected: { type: Type.STRING },
          summary: { type: Type.STRING },
          matchedKeywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          missingKeywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          suggestedAdditions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                suggestion: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ['section', 'suggestion', 'reason'],
            },
          },
        },
        required: [
          'jobTitleDetected',
          'summary',
          'matchedKeywords',
          'missingKeywords',
          'suggestedAdditions',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The AI service returned an empty analysis. Please try again.');
  }

  const parsed = JSON.parse(rawText) as JobMatchResult;
  return {
    jobTitleDetected: parsed.jobTitleDetected || 'Target Role',
    summary: parsed.summary || '',
    matchedKeywords: Array.isArray(parsed.matchedKeywords) ? parsed.matchedKeywords : [],
    missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords : [],
    suggestedAdditions: Array.isArray(parsed.suggestedAdditions)
      ? parsed.suggestedAdditions.map((item) => ({
          section:
            item.section === 'Skills' || item.section === 'Summary' || item.section === 'Experience'
              ? item.section
              : 'Experience',
          suggestion: item.suggestion,
          reason: item.reason,
        }))
      : [],
  };
}
