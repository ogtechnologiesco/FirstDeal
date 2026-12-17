import './style.css';
import { parseHash } from './router';
import { homeView } from './views/home';
import { challengesView } from './views/challenges';
import { challengeDetailView, setRerender } from './views/challengeDetail';
import { postChallengeView } from './views/postChallenge';
import { pilotsView } from './views/pilots';
import type { View } from './views/view';

const app = document.querySelector<HTMLDivElement>('#app')!;

function shell(content: string, active: string): string {
  const link = (hash: string, label: string, name: string) =>
    `<a href="${hash}"${name === active ? ' class="active"' : ''}>${label}</a>`;
  return `
    <header class="nav">
      <a class="logo" href="#/">First<span>Deal</span></a>
      <nav>
        ${link('#/challenges', 'Challenges', 'challenges')}
        ${link('#/post', 'Post a challenge', 'post')}
        ${link('#/pilots', 'Pilots', 'pilots')}
      </nav>
    </header>
    <main>${content}</main>
    <footer class="footer">
      FirstDeal · prototype — first customers, first revenue, first business · Vienna
    </footer>`;
}

function render() {
  const route = parseHash();
  let view: View;
  let active = '';
  switch (route.name) {
    case 'challenges':
      view = challengesView();
      active = 'challenges';
      break;
    case 'challenge':
      view = challengeDetailView(route.id);
      active = 'challenges';
      break;
    case 'post':
      view = postChallengeView();
      active = 'post';
      break;
    case 'pilots':
      view = pilotsView();
      active = 'pilots';
      break;
    default:
      view = homeView();
  }
  app.innerHTML = shell(view.html, active);
  view.mount?.(app);
  window.scrollTo(0, 0);
}

setRerender(render);
window.addEventListener('hashchange', render);
render();
