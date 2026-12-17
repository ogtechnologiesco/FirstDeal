import { getChallenges } from '../store';
import type { Category, ChallengeStatus } from '../types';
import type { View } from './view';

const CATEGORIES: (Category | 'All')[] = [
  'All',
  'Automation',
  'Data + Reporting',
  'Websites + Digital',
  'Operations',
];

const STATUS_LABEL: Record<ChallengeStatus, string> = {
  pending: 'Under review',
  open: 'Open for applications',
  'in-pilot': 'Pilot running',
  closed: 'Completed',
};

export function challengeCard(c: ReturnType<typeof getChallenges>[number]): string {
  return `
    <a class="challenge-card" href="#/challenge/${c.id}">
      <div class="card-top">
        <span class="tag tag-${c.status}">${STATUS_LABEL[c.status]}</span>
        <span class="posted">${c.postedDaysAgo === 0 ? 'Today' : `${c.postedDaysAgo}d ago`}</span>
      </div>
      <h3>${c.title}</h3>
      <p class="company">${c.company} · ${c.industry}</p>
      <p class="summary">${c.summary}</p>
      <div class="card-meta">
        <span class="budget">€${c.budget.toLocaleString('en-GB')}</span>
        <span>${c.timelineWeeks} wk${c.timelineWeeks > 1 ? 's' : ''}</span>
        <span class="cat">${c.category}</span>
        <span class="applicants">${c.applicants} applicant${c.applicants === 1 ? '' : 's'}</span>
      </div>
    </a>`;
}

export function challengesView(): View {
  return {
    html: `
      <section>
        <div class="board-head">
          <div>
            <h1>Challenge briefs</h1>
            <p class="muted">Funded problems from Vienna SMEs. Pick one, propose your approach, win your first deal.</p>
          </div>
          <a class="btn btn-primary" href="#/post">Post a challenge</a>
        </div>
        <div class="filters" id="filters">
          ${CATEGORIES.map(
            (c, i) =>
              `<button class="chip${i === 0 ? ' active' : ''}" data-cat="${c}">${c}</button>`,
          ).join('')}
        </div>
        <div class="grid" id="grid"></div>
      </section>
    `,
    mount(root) {
      const grid = root.querySelector<HTMLElement>('#grid')!;
      const render = (cat: string) => {
        const list = getChallenges().filter(
          (c) => c.status !== 'pending' && (cat === 'All' || c.category === cat),
        );
        grid.innerHTML = list.length
          ? list.map(challengeCard).join('')
          : '<p class="muted">No challenges in this category yet.</p>';
      };
      render('All');
      root.querySelector('#filters')!.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-cat]');
        if (!btn) return;
        root.querySelectorAll('.chip').forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
        render(btn.dataset.cat!);
      });
    },
  };
}
