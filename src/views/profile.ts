import { getUser, saveSettings } from '../auth';
import { getApplications, getChallenge, getChallenges } from '../store';
import type { View } from './view';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const STATUS_LABEL: Record<string, string> = {
  pending: 'Under review',
  open: 'Open for applications',
  'in-pilot': 'Pilot running',
  closed: 'Completed',
};

export function profileView(): View {
  const u = getUser();
  if (!u) {
    return {
      html: `<section class="narrow">
        <h1>Profile &amp; settings</h1>
        <p class="muted">Sign in with Google (top right) to view your profile, settings and activity.</p>
      </section>`,
    };
  }

  const myChallenges = getChallenges().filter((c) => c.userId === u.id);
  const myApps = getApplications().filter((a) => !a.userId || a.userId === u.id);

  return {
    html: `
      <section>
        <h1>Profile &amp; settings</h1>
        <div class="profile-head card">
          ${u.picture ? `<img class="avatar" src="${u.picture}" alt="" referrerpolicy="no-referrer" />` : ''}
          <div>
            <h2>${esc(u.displayName ?? u.name ?? 'Unnamed')}${u.isAdmin ? ' <span class="tag tag-pending">Admin</span>' : ''}</h2>
            <p class="muted">${esc(u.email ?? '')}</p>
          </div>
        </div>

        <h2 class="section-title">Settings</h2>
        <form id="settings-form" class="form card">
          <div class="row">
            <label>Display name
              <input name="displayName" value="${esc(u.displayName ?? u.name ?? '')}" placeholder="Shown on your applications" />
            </label>
            <label>I am a…
              <select name="role">
                <option value="" ${!u.role ? 'selected' : ''}>Not set</option>
                <option value="founder" ${u.role === 'founder' ? 'selected' : ''}>Founder — applying to briefs</option>
                <option value="company" ${u.role === 'company' ? 'selected' : ''}>Company — posting briefs</option>
              </select>
            </label>
          </div>
          <label>Bio / skills — shown to companies
            <textarea name="bio" rows="3" placeholder="e.g. CS student, Python & data automation, looking for first paid pilots">${esc(u.bio ?? '')}</textarea>
          </label>
          <button class="btn btn-primary" type="submit">Save settings</button>
          <span id="settings-saved" class="muted small"></span>
        </form>

        <h2 class="section-title">Your posted challenges</h2>
        ${
          myChallenges.length
            ? `<div class="grid">${myChallenges
                .map(
                  (c) => `
                <a class="challenge-card" href="#/challenge/${c.id}">
                  <div class="card-top">
                    <span class="tag tag-${c.status}">${STATUS_LABEL[c.status]}</span>
                    <span class="posted">${c.postedDaysAgo === 0 ? 'Today' : `${c.postedDaysAgo}d ago`}</span>
                  </div>
                  <h3>${c.title}</h3>
                  <div class="card-meta">
                    <span class="budget">€${c.budget.toLocaleString('en-GB')}</span>
                    <span class="applicants">${c.applicants} applicant${c.applicants === 1 ? '' : 's'}</span>
                  </div>
                </a>`,
                )
                .join('')}</div>`
            : '<p class="muted">Nothing posted yet. <a href="#/post">Post a challenge →</a></p>'
        }

        <h2 class="section-title">Your applications</h2>
        ${
          myApps.length
            ? `<div class="grid">${myApps
                .map((a) => {
                  const c = getChallenge(a.challengeId);
                  return `
                  <a class="challenge-card" href="#/challenge/${a.challengeId}">
                    <h3>${c?.title ?? 'Challenge'}</h3>
                    <p class="company">${c?.company ?? ''}</p>
                    <p class="summary">${a.proposal}</p>
                    <div class="card-meta">
                      <span>Proposed ${a.weeks} wk timeline</span>
                      <span class="applicants">Submitted ${new Date(a.submittedAt).toLocaleDateString('en-GB')}</span>
                    </div>
                  </a>`;
                })
                .join('')}</div>`
            : '<p class="muted">No applications yet. <a href="#/challenges">Browse open challenges →</a></p>'
        }
      </section>
    `,
    mount(root) {
      root.querySelector('#settings-form')!.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(e.target as HTMLFormElement);
        const saved = root.querySelector<HTMLElement>('#settings-saved')!;
        try {
          await saveSettings({
            displayName: String(f.get('displayName')),
            role: String(f.get('role')),
            bio: String(f.get('bio')),
          });
          saved.textContent = 'Saved.';
        } catch (err) {
          console.error(err);
          saved.textContent = 'Could not save — is the API server running?';
        }
      });
    },
  };
}
