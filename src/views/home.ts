import type { View } from './view';

export function homeView(): View {
  return {
    html: `
      <section class="hero">
        <p class="eyebrow">FirstDeal · Vienna</p>
        <h1>First customers. First revenue.<br/>First business.</h1>
        <p class="lede">
          A curated B2B marketplace where young founders win their first paid pilot —
          and SMEs get real problems solved without agency price tags.
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/challenges">Browse challenge briefs</a>
          <a class="btn btn-ghost" href="#/post">Post a challenge</a>
        </div>
      </section>

      <section class="split">
        <div class="card side-supply">
          <h2>Young founders</h2>
          <p class="muted">You have skills and ideas — we bring the demand.</p>
          <ul>
            <li>Real company briefs with real budgets</li>
            <li>A paid pilot, not a pitch competition</li>
            <li>A verified reference that leads to repeat work</li>
          </ul>
        </div>
        <div class="card side-demand">
          <h2>SMEs in Vienna</h2>
          <p class="muted">You have problems and budgets — we bring vetted talent.</p>
          <ul>
            <li>Small, well-scoped projects from €900–€2,500</li>
            <li>Founders from universities &amp; entrepreneurship programmes</li>
            <li>Low-risk pilot before any bigger commitment</li>
          </ul>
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
    `,
  };
}
