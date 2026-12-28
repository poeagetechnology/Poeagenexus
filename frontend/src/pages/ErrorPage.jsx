import { useEffect } from 'react';
import { useRouteError } from 'react-router';

export function ErrorPage() {
  const error = useRouteError();
  const stale = /dynamically imported module|Importing a module script failed|error loading/i.test(String(error?.message));
  useEffect(() => {
    // After a new release, an open tab may ask for files that no longer exist. One reload fixes that.
    if (stale && !sessionStorage.getItem('nexus-reloaded')) {
      sessionStorage.setItem('nexus-reloaded', '1');
      location.reload();
    }
  }, [stale]);
  return (
    <main className="on-dark grid min-h-svh place-items-center p-6">
      <div className="max-w-lg">
        <h1 className="h-section">Something went wrong</h1>
        <p className="lead mt-4">The page could not be displayed. Reloading usually helps.</p>
        <div className="mt-8 flex gap-4"><button type="button" onClick={() => location.reload()} className="btn btn-primary">Reload</button><a href="/" className="btn btn-ghost">Homepage</a></div>
      </div>
    </main>
  );
}
