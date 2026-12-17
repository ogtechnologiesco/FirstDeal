import './style.css';
import { parseHash } from './router';
import { homeView } from './views/home';
import { challengesView } from './views/challenges';
import { challengeDetailView, setRerender } from './views/challengeDetail';
import { postChallengeView } from './views/postChallenge';
import { pilotsView } from './views/pilots';
import { profileView } from './views/profile';
import { adminView } from './views/admin';
import { initStore } from './store';
import { getUser, initAuth, mountAuth } from './auth';
import { toggleTheme } from './theme';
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
        ${link('#/profile', 'Profile', 'profile')}
        ${getUser()?.isAdmin ? link('#/admin', 'Admin', 'admin') : ''}
        <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Toggle dark mode" title="Toggle dark/light">
          <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>
        <span id="auth-slot" class="auth-slot"></span>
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
    case 'profile':
      view = profileView();
      active = 'profile';
      break;
    case 'admin':
      view = adminView();
      active = 'admin';
      break;
    default:
      view = homeView();
  }
  app.innerHTML = shell(view.html, active);
  view.mount?.(app);
  mountAuth(app.querySelector<HTMLElement>('#auth-slot')!, render);
  window.scrollTo(0, 0);
}

async function boot() {
  try {
    await initStore();
    await initAuth();
  } catch (err) {
    console.error(err);
    app.innerHTML = shell(
      `<section><h1>Cannot reach the API</h1><p class="muted">Start the backend with <code>npm run server</code>, then reload.</p></section>`,
      '',
    );
    return;
  }
  render();
}

app.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('#theme-toggle')) toggleTheme();
});
setRerender(render);
window.addEventListener('hashchange', render);
void boot();
