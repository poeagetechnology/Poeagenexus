import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, matchRoutes } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './routes.jsx';
import './styles.css';

const container = document.getElementById('root');
const prerendered = container.querySelector('main') !== null;

// Load the current page's code before hydrating, so the prerendered HTML is never replaced by a blank state.
if (prerendered) {
  await Promise.all((matchRoutes(routes, location) ?? []).map(async ({ route }) => {
    if (!route.lazy) return;
    Object.assign(route, await route.lazy());
    delete route.lazy;
  }));
}
const router = createBrowserRouter(routes, prerendered ? { hydrationData: { loaderData: {} } } : undefined);
const app = <StrictMode><RouterProvider router={router} /></StrictMode>;
if (prerendered) hydrateRoot(container, app);
else createRoot(container).render(app);
sessionStorage.removeItem('nexus-reloaded');
