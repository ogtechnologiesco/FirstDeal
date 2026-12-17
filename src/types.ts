export type Category =
  | 'Automation'
  | 'Data + Reporting'
  | 'Websites + Digital'
  | 'Operations';

export type ChallengeStatus = 'pending' | 'open' | 'in-pilot' | 'closed';

export interface Challenge {
  id: string;
  company: string;
  industry: string;
  title: string;
  category: Category;
  budget: number;
  timelineWeeks: number;
  summary: string;
  scope: string[];
  successCriteria: string;
  postedDaysAgo: number;
  status: ChallengeStatus;
  applicants: number;
  userId?: string;
}

export interface Application {
  id: string;
  challengeId: string;
  founderName: string;
  skills: string;
  proposal: string;
  weeks: number;
  submittedAt: string;
  userId?: string;
}

export interface User {
  id: string;
  googleId: string;
  email?: string;
  name?: string;
  picture?: string;
  displayName?: string;
  role?: 'founder' | 'company';
  bio?: string;
}

export interface Milestone {
  label: string;
  done: boolean;
}

export interface Pilot {
  id: string;
  challengeTitle: string;
  company: string;
  founder: string;
  budget: number;
  milestones: Milestone[];
}
