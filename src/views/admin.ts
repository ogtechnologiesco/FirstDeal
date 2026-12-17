import { getUser } from '../auth';
import { getChallenges, initStore } from '../store';
import type { Application, Challenge, ChallengeStatus } from '../types';
import type { View } from './view';

const STATUSES: ChallengeStatus[] = ['pending', 'open', 'in-pilot', 'closed'];
const STATUS_LABEL: Record<ChallengeStatus, string> = {
  pending: 'Under review',
  open: 'Open',
  'in-pilot': 'Pilot running',
  closed: 'Completed',
};

async function api(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} → ${res.status}`);
  return res;
}

function challengeRow(c: Challenge): string {
  return `
    <div class="card admin-row">
      <div class="admin-row-main">
        <h3><a href="#/challenge/${c.id}">${c.title}</a></h3>
        <p class="company">${c.company} · ${c.industry} · €${c.budget.toLocaleString('en-GB')} · ${c.applicants} applicant${c.applicants === 1 ? '' : 's'}</p>
      </div>
      <div class="admin-row-actions">
        <select data-ch-status="${c.id}">
          ${STATUSES.map(
            (s) => `<option value="${s}" ${s === c.status ? 'selected' : ''}>${STATUS_LABEL[s]}</option>`,
          ).join('')}
        </select>
        <button class="chip danger" data-ch-del="${c.id}" type="button">Delete</button>
      </div>
    </div>`;
}

function applicationRow(a: Application, challenges: Challenge[]): string {
  const c = challenges.find((ch) => ch.id === a.challengeId);
  return `
    <div class="card admin-row">
      <div class="admin-row-main">
        <h3>${a.founderName} <span class="muted">→ ${c?.title ?? a.challengeId}</span></h3>
        <p class="company">${a.skills} · ${a.weeks} wk · ${new Date(a.submittedAt).toLocaleDateString('en-GB')}</p>
        <p class="summary">${a.proposal}</p>
      </div>
      <div class="admin-row-actions">
        <button class="chip danger" data-app-del="${a.id}" type="button">Delete</button>
      </div>
    </div>`;
}

export function adminView(): View {
  const u = getUser();
  if (!u) {
    return {
      html: `<section class="narrow"><h1>Admin</h1><p class="muted">Sign in with an admin account to review posted challenges and applications.</p></section>`,
    };
  }
  if (!u.isAdmin) {
    return {
      html: `<section class="narrow"><h1>Admin</h1><p class="muted">This area is restricted to FirstDeal admins.</p></section>`,
    };
  }
  return {
    html: `
      <section>
        <h1>Admin review</h1>
        <p class="muted">Approve pending briefs, change status, or remove spam. New challenges start as <em>Under review</em> and go live when set to <em>Open</em>.</p>
        <h2 class="section-title">Challenges</h2>
        <div id="admin-challenges"><p class="muted">Loading…</p></div>
        <h2 class="section-title">Applications</h2>
        <div id="admin-apps"><p class="muted">Loading…</p></div>
      </section>
    `,
    async mount(root) {
      const chBox = root.querySelector<HTMLElement>('#admin-challenges')!;
      const appBox = root.querySelector<HTMLElement>('#admin-apps')!;
      let apps: Application[] = [];

      const renderChallenges = () => {
        const list = getChallenges();
        chBox.innerHTML = list.length
          ? list.map(challengeRow).join('')
          : '<p class="muted">No challenges.</p>';
      };
      const renderApps = () => {
        appBox.innerHTML = apps.length
          ? apps.map((a) => applicationRow(a, getChallenges())).join('')
          : '<p class="muted">No applications.</p>';
      };
      const reload = async () => {
        await initStore();
        apps = (await (await api('/api/admin/applications')).json()) as Application[];
        renderChallenges();
        renderApps();
      };
      const fail = (err: unknown) => {
        console.error(err);
        chBox.insertAdjacentHTML(
          'afterbegin',
          '<p class="muted small">Action failed — are you still signed in as admin?</p>',
        );
      };

      chBox.addEventListener('change', async (e) => {
        const sel = (e.target as HTMLElement).closest<HTMLSelectElement>(
          'select[data-ch-status]',
        );
        if (!sel) return;
        try {
          await api(`/api/admin/challenges/${sel.dataset.chStatus}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          await reload();
        } catch (err) {
          fail(err);
        }
      });
      chBox.addEventListener('click', async (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(
          'button[data-ch-del]',
        );
        if (!btn || !confirm('Delete this challenge and its applications?')) return;
        try {
          await api(`/api/admin/challenges/${btn.dataset.chDel}`, { method: 'DELETE' });
          await reload();
        } catch (err) {
          fail(err);
        }
      });
      appBox.addEventListener('click', async (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(
          'button[data-app-del]',
        );
        if (!btn || !confirm('Delete this application?')) return;
        try {
          await api(`/api/admin/applications/${btn.dataset.appDel}`, { method: 'DELETE' });
          await reload();
        } catch (err) {
          fail(err);
        }
      });

      try {
        await reload();
      } catch (err) {
        chBox.innerHTML = '<p class="muted">Could not load admin data — is the API server running?</p>';
        appBox.innerHTML = '';
        console.error(err);
      }
    },
  };
}
