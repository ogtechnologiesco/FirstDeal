import { getApplications, getChallenge, getPilots, toggleMilestone } from '../store';
import type { View } from './view';

export function pilotsView(): View {
  const pilots = getPilots();
  const apps = getApplications();

  return {
    html: `
      <section>
        <h1>Pilots &amp; applications</h1>
        <p class="muted">Track paid pilots against agreed milestones — and your submitted proposals.</p>

        <h2 class="section-title">Active pilots</h2>
        ${
          pilots.length
            ? pilots
                .map((p) => {
                  const done = p.milestones.filter((m) => m.done).length;
                  const pct = Math.round((done / p.milestones.length) * 100);
                  return `
              <div class="card pilot">
                <div class="pilot-head">
                  <div>
                    <h3>${p.challengeTitle}</h3>
                    <p class="company">${p.company} ↔ ${p.founder}</p>
                  </div>
                  <div class="pilot-budget">€${p.budget.toLocaleString('en-GB')}</div>
                </div>
                <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
                <p class="muted small">${done}/${p.milestones.length} milestones · ${pct}%</p>
                <ul class="milestones">
                  ${p.milestones
                    .map(
                      (m, i) => `
                    <li>
                      <label class="milestone">
                        <input type="checkbox" data-pilot="${p.id}" data-index="${i}" ${m.done ? 'checked' : ''}/>
                        <span class="${m.done ? 'done' : ''}">${m.label}</span>
                      </label>
                    </li>`,
                    )
                    .join('')}
                </ul>
              </div>`;
                })
                .join('')
            : '<p class="muted">No pilots yet. They appear here once a company selects a founder.</p>'
        }

        <h2 class="section-title">Your applications</h2>
        ${
          apps.length
            ? `<div class="grid">${apps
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
            : `<p class="muted">You haven't applied to any briefs yet. <a href="#/challenges">Browse open challenges →</a></p>`
        }
      </section>
    `,
    mount(root) {
      root.addEventListener('change', async (e) => {
        const input = (e.target as HTMLElement).closest<HTMLInputElement>(
          'input[type="checkbox"][data-pilot]',
        );
        if (!input) return;
        try {
          await toggleMilestone(input.dataset.pilot!, Number(input.dataset.index));
        } catch (err) {
          console.error(err);
          input.checked = !input.checked;
          alert('Could not save the milestone — is the API server running?');
          return;
        }
        const span = input.parentElement!.querySelector('span')!;
        span.classList.toggle('done', input.checked);
        const pilot = getPilots().find((p) => p.id === input.dataset.pilot!)!;
        const done = pilot.milestones.filter((m) => m.done).length;
        const pct = Math.round((done / pilot.milestones.length) * 100);
        const card = input.closest('.pilot')!;
        card.querySelector<HTMLElement>('.progress-fill')!.style.width = `${pct}%`;
        card.querySelector('.small')!.textContent = `${done}/${pilot.milestones.length} milestones · ${pct}%`;
      });
    },
  };
}
