export type Category =
  | 'Automation'
  | 'Data + Reporting'
  | 'Websites + Digital'
  | 'Operations';

export type ChallengeStatus = 'open' | 'in-pilot' | 'closed';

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
}

export interface Application {
  id: string;
  challengeId: string;
  founderName: string;
  skills: string;
  proposal: string;
  weeks: number;
  submittedAt: string;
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
