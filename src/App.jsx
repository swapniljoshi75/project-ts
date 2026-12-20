import { lazy, Suspense, useEffect, useState } from 'react';
import { Landing } from './components/Landing/Landing';

// The 3D designer pulls in three.js, so it loads only when someone opens it.
const DesignRoom = lazy(() => import('./components/Design/DesignRoom'));

/** Tiny hash router: `#/design` opens the 3D room designer, anything else is the landing page. */
function useRoute() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash.startsWith('#/design') ? 'design' : 'home';
}

export default function App() {
  const route = useRoute();
  if (route === 'design')
    return (
      <Suspense fallback={<div className="grid h-full place-items-center bg-[#ece4d8] font-serif text-[20px] text-ink-soft">Setting up your room…</div>}>
        <DesignRoom />
      </Suspense>
    );
  return (
    <div className="flex h-full flex-col">
      <Landing />
    </div>
  );
}
