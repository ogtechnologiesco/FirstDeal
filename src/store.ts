import { SEED_CHALLENGES, SEED_PILOTS } from './data';
import type { Application, Challenge, Pilot } from './types';

const KEY = 'firstdeal.state.v1';

interface State {
  challenges: Challenge[];
  applications: Application[];
  pilots: Pilot[];
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch {
    /* corrupted state — reseed */
  }
  const fresh: State = {
    challenges: [...SEED_CHALLENGES],
    applications: [],
    pilots: [...SEED_PILOTS],
  };
  return fresh;
}

let state = load();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function getChallenges(): Challenge[] {
  return state.challenges;
}

export function getChallenge(id: string): Challenge | undefined {
  return state.challenges.find((c) => c.id === id);
}

export function addChallenge(c: Omit<Challenge, 'id' | 'postedDaysAgo' | 'status' | 'applicants'>): Challenge {
  const challenge: Challenge = {
    ...c,
    id: `ch-${Date.now().toString(36)}`,
    postedDaysAgo: 0,
    status: 'open',
    applicants: 0,
  };
  state.challenges.unshift(challenge);
  save();
  return challenge;
}

export function getApplications(): Application[] {
  return state.applications;
}

export function applicationsFor(challengeId: string): Application[] {
  return state.applications.filter((a) => a.challengeId === challengeId);
}

export function addApplication(a: Omit<Application, 'id' | 'submittedAt'>): Application {
  const app: Application = {
    ...a,
    id: `app-${Date.now().toString(36)}`,
    submittedAt: new Date().toISOString(),
  };
  state.applications.push(app);
  const ch = getChallenge(a.challengeId);
  if (ch) ch.applicants += 1;
  save();
  return app;
}

export function getPilots(): Pilot[] {
  return state.pilots;
}

export function toggleMilestone(pilotId: string, index: number) {
  const pilot = state.pilots.find((p) => p.id === pilotId);
  if (pilot && pilot.milestones[index]) {
    pilot.milestones[index].done = !pilot.milestones[index].done;
    save();
  }
}
