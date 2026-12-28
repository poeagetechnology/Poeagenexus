import { SiteLayout } from './layouts/SiteLayout.jsx';
import { ErrorPage } from './pages/ErrorPage.jsx';
import { services } from './data/services/index.js';

// Every page is its own chunk. `Component` is the name React Router looks for in lazy modules.
const service = (slug) => async () => {
  const { ServicePage } = await import('./pages/ServicePage.jsx');
  return { Component: () => <ServicePage key={slug} slug={slug} /> };
};
const legal = (kind) => async () => {
  const { LegalPage } = await import('./pages/Legal.jsx');
  return { Component: () => <LegalPage key={kind} kind={kind} /> };
};

export const routes = [
  {
    path: '/',
    Component: SiteLayout,
    ErrorBoundary: ErrorPage,
    HydrateFallback: () => null,
    children: [
      { index: true, lazy: () => import('./pages/Home.jsx') },
      { path: 'about', lazy: () => import('./pages/About.jsx') },
      { path: 'services', lazy: () => import('./pages/Services.jsx') },
      ...services.map((s) => ({ path: `services/${s.slug}`, lazy: service(s.slug) })),
      { path: 'industries', lazy: () => import('./pages/Industries.jsx') },
      { path: 'hire-talent', lazy: () => import('./pages/HireTalent.jsx') },
      { path: 'careers', lazy: () => import('./pages/Careers.jsx') },
      { path: 'careers/:slug', lazy: () => import('./pages/Job.jsx') },
      { path: 'recruitment-process', lazy: () => import('./pages/RecruitmentProcess.jsx') },
      { path: 'insights', lazy: () => import('./pages/Insights.jsx') },
      { path: 'insights/:slug', lazy: () => import('./pages/Article.jsx') },
      { path: 'contact', lazy: () => import('./pages/Contact.jsx') },
      { path: 'privacy-policy', lazy: legal('privacy') },
      { path: 'terms-and-conditions', lazy: legal('terms') },
      { path: 'unsubscribe', lazy: () => import('./pages/Unsubscribe.jsx') },
      { path: '*', lazy: () => import('./pages/NotFound.jsx') },
    ],
  },
  { path: '/admin/*', ErrorBoundary: ErrorPage, HydrateFallback: () => null, lazy: () => import('./pages/admin/AdminApp.jsx') },
];
