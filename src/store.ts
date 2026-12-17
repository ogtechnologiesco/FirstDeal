import type { Application, Challenge, Pilot } from './types';

interface State {
  challenges: Challenge[];
  applications: Application[];
  pilots: Pilot[];
}

let state: State = { challenges: [], applications: [], pilots: [] };

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export async function initStore(): Promise<void> {
  state = await api<State>('/api/state');
}

export function getChallenges(): Challenge[] {
  return state.challenges;
}

export function getChallenge(id: string): Challenge | undefined {
  return state.challenges.find((c) => c.id === id);
}

export async function addChallenge(
  c: Omit<Challenge, 'id' | 'postedDaysAgo' | 'status' | 'applicants'>,
): Promise<Challenge> {
  const challenge = await api<Challenge>('/api/challenges', {
    method: 'POST',
    body: JSON.stringify(c),
  });
  state.challenges.unshift(challenge);
  return challenge;
}

export function getApplications(): Application[] {
  return state.applications;
}

export function applicationsFor(challengeId: string): Application[] {
  return state.applications.filter((a) => a.challengeId === challengeId);
}

export async function addApplication(
  a: Omit<Application, 'id' | 'submittedAt'>,
): Promise<Application> {
  const app = await api<Application>('/api/applications', {
    method: 'POST',
    body: JSON.stringify(a),
  });
  state.applications.push(app);
  const ch = getChallenge(a.challengeId);
  if (ch) ch.applicants += 1;
  return app;
}

export function getPilots(): Pilot[] {
  return state.pilots;
}

export async function toggleMilestone(pilotId: string, index: number): Promise<void> {
  const pilot = await api<Pilot>(`/api/pilots/${pilotId}/milestones/${index}/toggle`, {
    method: 'POST',
  });
  const i = state.pilots.findIndex((p) => p.id === pilot.id);
  if (i >= 0) state.pilots[i] = pilot;
}
