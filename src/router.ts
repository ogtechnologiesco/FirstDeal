export type Route =
  | { name: 'home' }
  | { name: 'challenges' }
  | { name: 'challenge'; id: string }
  | { name: 'post' }
  | { name: 'pilots' };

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
    default:
      return { name: 'home' };
  }
}

export function navigate(hash: string) {
  location.hash = hash;
}
