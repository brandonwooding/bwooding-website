import React, { useState, useEffect } from 'react';
import { Page } from '../types';
import HomeView from './pages/HomeView';
import WritingsView from './pages/WritingsView';
import ProjectsView from './pages/ProjectsView';
import Layout from './layout/Layout';

// 3D desk landing page (pages/Home3DView + components/desk) is disconnected for now. To reconnect:
//   const Home3DView = lazy(() => import('./pages/Home3DView'));
//   if (new URLSearchParams(location.search).get('v') === '3d' && currentPage === Page.Profile)
//     return <Suspense fallback={<DeskLoader progress={3} />}><Home3DView /></Suspense>;

// old hashes, still used by the 3D desk's hotspots
const ALIASES: Record<string, Page> = { home: Page.Profile, writings: Page.Blog, contact: Page.Profile };

// #blog/<post-id> opens one post
const routeFromHash = (): [Page, string?] => {
  const [hash, id] = window.location.hash.replace('#', '').split('/');
  if (ALIASES[hash]) return [ALIASES[hash]];
  return (Object.values(Page) as string[]).includes(hash) ? [hash as Page, id] : [Page.Profile];
};

const App: React.FC = () => {
  const [[currentPage, id], setRoute] = useState(routeFromHash);

  useEffect(() => {
    const onHashChange = () => { setRoute(routeFromHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <Layout currentPage={currentPage}>
      {currentPage === Page.Blog ? <WritingsView postId={id} /> : currentPage === Page.Projects ? <ProjectsView /> : <HomeView />}
    </Layout>
  );
};

export default App;
