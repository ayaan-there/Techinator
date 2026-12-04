/** Lightweight hash routing so the app needs no router dependency. */

export type Route =
  | { name: 'landing' }
  | { name: 'play'; packId?: string }
  | { name: 'challenge'; id: string }
  | { name: 'leaderboard' }
  | { name: 'about' }
  | { name: 'not-found'; path: string };

const decode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export function parseHash(hash: string): Route {
  const raw = String(hash ?? '').replace(/^#\/?/, '');
  const [pathname = '', query = ''] = raw.split('?');
  const segments = pathname.split('/').filter(Boolean).map(decode);
  const first = segments[0] ?? '';

  if (!first || first === 'home') return { name: 'landing' };
  if (first === 'play') {
    const packId = segments[1] ?? new URLSearchParams(query).get('pack') ?? '';
    return packId ? { name: 'play', packId } : { name: 'play' };
  }
  if (first === 'challenge') {
    const id = segments[1] ?? new URLSearchParams(query).get('id') ?? '';
    return id ? { name: 'challenge', id } : { name: 'landing' };
  }
  if (first === 'leaderboard') return { name: 'leaderboard' };
  if (first === 'about') return { name: 'about' };
  return { name: 'not-found', path: raw };
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'landing':
      return '#/';
    case 'play':
      return route.packId ? `#/play/${encodeURIComponent(route.packId)}` : '#/play';
    case 'challenge':
      return `#/challenge/${encodeURIComponent(route.id)}`;
    case 'leaderboard':
      return '#/leaderboard';
    case 'about':
      return '#/about';
    case 'not-found':
      return '#/';
  }
}

export function routeKey(route: Route): string {
  return routeToHash(route);
}
