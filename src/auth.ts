export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  picture?: string;
  displayName?: string;
  role?: 'founder' | 'company';
  bio?: string;
  isAdmin?: boolean;
}

interface GsiButtonConfiguration {
  client_id: string;
  callback: (response: { credential: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GsiButtonConfiguration) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

let user: AuthUser | null = null;
let googleClientId: string | null = null;

export function getUser(): AuthUser | null {
  return user;
}

export async function saveSettings(patch: {
  displayName?: string;
  role?: string;
  bio?: string;
}): Promise<void> {
  const res = await fetch('/api/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`PATCH /api/me → ${res.status}`);
  user = (await res.json()) as AuthUser;
}

export async function initAuth(): Promise<void> {
  try {
    const cfg = (await (await fetch('/api/config')).json()) as {
      googleClientId: string | null;
    };
    googleClientId = cfg.googleClientId;
    const res = await fetch('/api/me');
    if (res.ok) user = (await res.json()) as AuthUser;
  } catch {
    /* API unreachable — initStore surfaces the error */
  }
}

async function signIn(credential: string, slot: HTMLElement, onChange: () => void) {
  const res = await fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  if (res.ok) {
    user = (await res.json()) as AuthUser;
    onChange();
  } else {
    slot.innerHTML = '<span class="muted small">Sign-in failed</span>';
  }
}

export function mountAuth(slot: HTMLElement, onChange: () => void) {
  if (user) {
    slot.innerHTML = `
      <div class="user-chip">
        ${user.picture ? `<img src="${user.picture}" alt="" referrerpolicy="no-referrer" />` : ''}
        <a class="user-name" href="#/profile">${user.displayName ?? user.name ?? user.email ?? 'Signed in'}</a>
        <button class="chip" id="logout-btn" type="button">Log out</button>
      </div>`;
    slot.querySelector('#logout-btn')!.addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      user = null;
      onChange();
    });
    return;
  }
  if (!googleClientId) {
    slot.innerHTML =
      '<span class="muted small">Sign-in unavailable — set GOOGLE_CLIENT_ID</span>';
    return;
  }
  if (!window.google?.accounts) {
    slot.innerHTML = '<span class="muted small">Loading sign-in…</span>';
    setTimeout(() => {
      if (slot.isConnected && !user) mountAuth(slot, onChange);
    }, 400);
    return;
  }
  window.google.accounts.id.initialize({
    client_id: googleClientId,
    callback: (r) => void signIn(r.credential, slot, onChange),
  });
  window.google.accounts.id.renderButton(slot, {
    theme: 'outline',
    size: 'medium',
    text: 'signin_with',
    shape: 'pill',
  });
}
