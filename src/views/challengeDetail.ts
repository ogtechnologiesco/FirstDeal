import { addApplication, applicationsFor, getChallenge } from '../store';
import { getUser } from '../auth';
import type { View } from './view';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const STATUS_LABEL = {
  pending: 'Under review',
  open: 'Open for applications',
  'in-pilot': 'Pilot running',
  closed: 'Completed',
} as const;

export function challengeDetailView(id: string): View {
  const c = getChallenge(id);
  if (!c) {
    return {
      html: `<section><h1>Brief not found</h1><p class="muted">This challenge may have been removed.</p><a class="btn btn-ghost" href="#/challenges">Back to briefs</a></section>`,
    };
  }

  const alreadyApplied = applicationsFor(c.id).length > 0;
  const applyDisabled = c.status !== 'open';

  return {
    html: `
      <section class="detail">
        <a class="back" href="#/challenges">← All briefs</a>
        <div class="detail-head">
          <div>
            <span class="tag tag-${c.status}">${STATUS_LABEL[c.status]}</span>
            <h1>${c.title}</h1>
            <p class="company">${c.company} · ${c.industry}</p>
          </div>
          <div class="facts">
            <div><span class="fact-label">Budget</span><strong>€${c.budget.toLocaleString('en-GB')}</strong></div>
            <div><span class="fact-label">Timeline</span><strong>${c.timelineWeeks} weeks</strong></div>
            <div><span class="fact-label">Category</span><strong>${c.category}</strong></div>
            <div><span class="fact-label">Applicants</span><strong>${c.applicants}</strong></div>
          </div>
        </div>

        <div class="detail-body">
          <div class="brief">
            <h2>The problem</h2>
            <p>${c.summary}</p>
            <h2>Scope</h2>
            <ul>${c.scope.map((s) => `<li>${s}</li>`).join('')}</ul>
            <h2>Success criteria</h2>
            <p class="success-box">${c.successCriteria}</p>
            <p class="fine-print">Payment is made directly between company and founder under agreed project terms. FirstDeal charges a platform fee on completed projects.</p>
          </div>

          <aside class="apply-panel" id="apply-panel">
            ${
              alreadyApplied
                ? `<h2>Your application</h2>
                   <p class="applied-note">Application submitted. The company reviews proposals and selects a team for the paid pilot.</p>
                   <p class="muted">${applicationsFor(c.id)[0].proposal}</p>`
                : applyDisabled
                  ? `<h2>Applications closed</h2><p class="muted">This challenge is no longer accepting proposals.</p>`
                  : `<h2>Apply with a proposal</h2>
               <form id="apply-form">
                 <label>Your name
                   <input name="founderName" required placeholder="e.g. Lena K., 24" value="${esc(getUser()?.name ?? '')}" />
                 </label>
                 <label>Relevant skills
                   <input name="skills" required placeholder="e.g. Python, data automation, Excel" />
                 </label>
                 <label>Short proposal — how would you solve it?
                   <textarea name="proposal" rows="5" required placeholder="Approach, rough plan, what the company gets…"></textarea>
                 </label>
                 <label>Your timeline (weeks)
                   <input name="weeks" type="number" min="1" max="12" value="${c.timelineWeeks}" required />
                 </label>
                 <button class="btn btn-primary" type="submit">Submit application</button>
                 <p class="fine-print">Proposals are short on purpose — the company picks an approach, not a CV.</p>
               </form>`
            }
          </aside>
        </div>
      </section>
    `,
    mount(root) {
      root.querySelector('#apply-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(e.target as HTMLFormElement);
        try {
          await addApplication({
            challengeId: c.id,
            founderName: String(f.get('founderName')),
            skills: String(f.get('skills')),
            proposal: String(f.get('proposal')),
            weeks: Number(f.get('weeks')),
          });
        } catch (err) {
          console.error(err);
          alert('Could not submit your application — is the API server running?');
          return;
        }
        location.hash = `#/challenge/${c.id}`;
        renderApp();
      });
    },
  };
}

// Set by main.ts — re-render current route after submit.
let renderApp = () => {};
export function setRerender(fn: () => void) {
  renderApp = fn;
}
