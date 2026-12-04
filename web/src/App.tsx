import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Shell from './components/Shell';
import { NeonButton, Panel } from './components/ui';
import { PreferencesProvider } from './lib/preferences';
import { parseHash, routeToHash, type Route } from './lib/routing';
import About from './screens/About';
import Challenge from './screens/Challenge';
import Game from './screens/Game';
import Landing from './screens/Landing';
import Leaderboard from './screens/Leaderboard';

function RoutedApp() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const go = useCallback((next: Route) => {
    const hash = routeToHash(next);
    if (window.location.hash === hash) setRoute(next);
    else window.location.hash = hash;
    window.scrollTo(0, 0);
  }, []);

  const home = useCallback(() => go({ name: 'landing' }), [go]);

  let content: ReactNode;
  switch (route.name) {
    case 'play':
      content = <Game key={`play:${route.packId ?? 'all'}`} {...(route.packId ? { packId: route.packId } : {})} onHome={home} />;
      break;
    case 'challenge':
      content = <Challenge key={`challenge:${route.id}`} id={route.id} onHome={home} />;
      break;
    case 'leaderboard':
      content = <Leaderboard />;
      break;
    case 'about':
      content = <About />;
      break;
    case 'not-found':
      content = (
        <Panel className="mx-auto max-w-xl p-8 text-center" data-testid="not-found">
          <h1 className="text-3xl font-black text-white">That circuit goes nowhere.</h1>
          <p className="mt-3 text-sm text-slate-400">The page you asked for doesn&apos;t exist.</p>
          <NeonButton className="mt-6" onClick={home}>Back home</NeonButton>
        </Panel>
      );
      break;
    case 'landing':
    default:
      content = <Landing />;
      break;
  }

  return <Shell route={route}>{content}</Shell>;
}

export default function App() {
  return <PreferencesProvider><RoutedApp /></PreferencesProvider>;
}
