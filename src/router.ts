export type Route =
  | { name: 'home' }
  | { name: 'challenges' }
  | { name: 'challenge'; id: string }
  | { name: 'post' }
  | { name: 'pilots' }
  | { name: 'profile' }
  | { name: 'admin' };

export function parseHash(): Route {
  const hash = location.hash.replace(/^#\/?/, '');
  const [head, arg] = hash.split('/');
  switch (head) {
    case 'challenges':
      return { name: 'challenges' };
    case 'challenge':
      return arg ? { name: 'challenge', id: arg } : { name: 'challenges' };
    case 'post':
      return { name: 'post' };
    case 'pilots':
      return { name: 'pilots' };
    case 'profile':
      return { name: 'profile' };
    case 'admin':
      return { name: 'admin' };
    default:
      return { name: 'home' };
  }
}

export function navigate(hash: string) {
  location.hash = hash;
}
