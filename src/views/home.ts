import { getChallenges, getPilots } from '../store';
import { challengeCard } from './challenges';
import type { View } from './view';

export function homeView(): View {
  const live = getChallenges().filter((c) => c.status !== 'pending');
  const open = live.filter((c) => c.status === 'open');
  const budgetSum = open.reduce((sum, c) => sum + c.budget, 0);
  const pilots = getPilots().length;
  const featured = live.slice(0, 3);

  const stat = (value: string, label: string) =>
    `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`;

  return {
    html: `
      <section class="hero">
        <span class="hero-badge">Curated B2B marketplace · Vienna</span>
        <h1>First customers. First revenue.<br/><span class="accent-line">First business.</span></h1>
        <p class="lede">
          A curated B2B marketplace where young founders win their first paid pilot —
          and SMEs get real problems solved without agency price tags.
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/challenges">Browse challenge briefs</a>
          <a class="btn btn-ghost" href="#/post">Post a challenge</a>
        </div>
        <div class="hero-stats">
          ${stat(`€${(budgetSum / 1000).toFixed(1)}k`, 'in live briefs')}
          ${stat(String(open.length), `open brief${open.length === 1 ? '' : 's'}`)}
          ${stat(String(pilots), `pilot${pilots === 1 ? '' : 's'} running`)}
        </div>
      </section>

      <section>
        <div class="section-head">
          <h2 class="section-title">Latest briefs</h2>
          <a class="see-all" href="#/challenges">All challenges →</a>
        </div>
        <div class="grid">${featured.map(challengeCard).join('')}</div>
      </section>

      <section class="split">
        <div class="card side-supply">
          <p class="card-eyebrow">For young founders</p>
          <h2>You bring the skills — we bring the demand</h2>
          <ul>
            <li>Real company briefs with real budgets</li>
            <li>A paid pilot, not a pitch competition</li>
            <li>A verified reference that leads to repeat work</li>
          </ul>
          <a class="see-all" href="#/challenges">Find a brief →</a>
        </div>
        <div class="card side-demand">
          <p class="card-eyebrow">For SMEs in Vienna</p>
          <h2>You bring the problem — we bring vetted talent</h2>
          <ul>
            <li>Small, well-scoped projects from €900–€2,500</li>
            <li>Founders from universities &amp; entrepreneurship programmes</li>
            <li>Low-risk pilot before any bigger commitment</li>
          </ul>
          <a class="see-all" href="#/post">Post a challenge →</a>
        </div>
      </section>

      <section>
        <h2 class="section-title">How it works</h2>
        <ol class="steps">
          <li><strong>A company publishes</strong> a defined problem and budget.</li>
          <li><strong>Young founders apply</strong> with a short solution proposal.</li>
          <li><strong>The company selects</strong> a team for a paid pilot.</li>
          <li><strong>Both sides agree</strong> scope, milestones and acceptance criteria.</li>
          <li><strong>A successful pilot</strong> becomes repeat work — and a first reference.</li>
        </ol>
        <p class="fine-print">
          The platform facilitates the relationship; payment is made directly between
          company and founder. FirstDeal does not hold client funds.
        </p>
      </section>

      <section class="cta-band">
        <h2>Ready for your first deal?</h2>
        <p>Pick a funded brief, propose your approach, and start your first paid pilot.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/challenges">Browse challenges</a>
          <a class="btn btn-ghost" href="#/profile">Create your profile</a>
        </div>
      </section>
    `,
  };
}
