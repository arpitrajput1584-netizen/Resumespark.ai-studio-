export interface WorkExperienceInput {
  id: string;
  company: string;
  role: string;
  dates: string;
  bullets: string;
}

export interface EducationInput {
  id: string;
  school: string;
  degree: string;
  dates: string;
  details?: string;
}

export interface ResumeInput {
  fullName: string;
  targetJobTitle: string;
  yearsExperience: string;
  contactInfo: string;
  workHistory: WorkExperienceInput[];
  education: EducationInput[];
  skills: string;
}

export interface ImprovedWorkExperience {
  id: string;
  company: string;
  role: string;
  dates: string;
  bullets: string[];
}

export interface ImprovedEducation {
  id: string;
  school: string;
  degree: string;
  dates: string;
  details?: string;
}

export interface ImprovedResume {
  fullName: string;
  targetJobTitle: string;
  contactInfo: string;
  summary: string;
  workHistory: ImprovedWorkExperience[];
  education: ImprovedEducation[];
  skills: string[];
}

export interface SuggestedAddition {
  section: 'Skills' | 'Summary' | 'Experience';
  suggestion: string;
  reason: string;
}

export interface JobMatchResult {
  jobTitleDetected: string;
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestedAdditions: SuggestedAddition[];
}

export type PlanTier = 'free' | 'pro';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  plan: PlanTier;
  monthKey: string;
  generationsThisMonth: number;
  jobScansThisMonth: number;
  freeGenerationLimit: number;
  freeJobScanLimit: number;
  createdAt: string;
}

export interface SavedResumeRecord {
  id: string;
  userId: string;
  title: string;
  input: ResumeInput;
  improved: ImprovedResume | null;
  lastJobMatch: JobMatchResult | null;
  createdAt: string;
  updatedAt: string;
}
