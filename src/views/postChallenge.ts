import { addChallenge } from '../store';
import type { Category } from '../types';
import type { View } from './view';

const CATEGORIES: Category[] = [
  'Automation',
  'Data + Reporting',
  'Websites + Digital',
  'Operations',
];

export function postChallengeView(): View {
  return {
    html: `
      <section class="narrow">
        <h1>Post a challenge</h1>
        <p class="muted">
          Describe a bounded problem with a real budget. Curated young founders
          apply with short proposals — you pick one for a paid pilot.
        </p>
        <form id="post-form" class="form">
          <div class="row">
            <label>Company name
              <input name="company" required placeholder="e.g. Stadtbäckerei Hornig" />
            </label>
            <label>Industry
              <input name="industry" required placeholder="e.g. Retail · Bakery" />
            </label>
          </div>
          <label>Challenge title
            <input name="title" required placeholder="e.g. Automated weekly stock report" />
          </label>
          <div class="row">
            <label>Category
              <select name="category" required>
                ${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}
              </select>
            </label>
            <label>Budget (€)
              <input name="budget" type="number" min="300" max="10000" step="50" value="1500" required />
            </label>
            <label>Timeline (weeks)
              <input name="timelineWeeks" type="number" min="1" max="12" value="2" required />
            </label>
          </div>
          <label>The problem — what's slowing you down?
            <textarea name="summary" rows="4" required placeholder="What happens today, why it hurts, what better looks like…"></textarea>
          </label>
          <label>Scope — one item per line
            <textarea name="scope" rows="3" required placeholder="Combine three CSV exports into one weekly report&#10;Flag low-stock items&#10;Written handover instructions"></textarea>
          </label>
          <label>Success criteria — how you'll know the pilot worked
            <input name="successCriteria" required placeholder="e.g. Accurate report in under 10 minutes + handover doc" />
          </label>
          <button class="btn btn-primary" type="submit">Publish challenge</button>
          <p class="fine-print">
            A FirstDeal curator reviews every brief before it goes live — defined
            scope and a real budget are required.
          </p>
        </form>
      </section>
    `,
    mount(root) {
      root.querySelector('#post-form')!.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(e.target as HTMLFormElement);
        const scope = String(f.get('scope'))
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        let created;
        try {
          created = await addChallenge({
            company: String(f.get('company')),
            industry: String(f.get('industry')),
            title: String(f.get('title')),
            category: String(f.get('category')) as Category,
            budget: Number(f.get('budget')),
            timelineWeeks: Number(f.get('timelineWeeks')),
            summary: String(f.get('summary')),
            scope: scope.length ? scope : ['To be defined with the founder'],
            successCriteria: String(f.get('successCriteria')),
          });
        } catch (err) {
          console.error(err);
          alert('Could not publish the challenge — is the API server running?');
          return;
        }
        location.hash = `#/challenge/${created.id}`;
      });
    },
  };
}
