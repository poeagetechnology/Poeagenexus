import { useEffect, useState } from 'react';
import snapshot from '../data/snapshot.json';
import { api } from '../services/api.js';

// Articles and vacancies are baked in at build time so they are in the HTML, then refreshed
// from the API. If the API cannot be reached, visitors still see the build-time copy.
const live = {};
const sources = { posts: '/blog', jobs: '/jobs' };

export function useContent(kind) {
  const [state, setState] = useState({ items: live[kind] ?? snapshot[kind], status: live[kind] ? 'live' : 'snapshot' });
  useEffect(() => {
    if (live[kind]) return undefined;
    const controller = new AbortController();
    api(sources[kind], { signal: controller.signal })
      .then(({ items }) => {
        live[kind] = items;
        setState({ items, status: 'live' });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setState((s) => ({ ...s, status: 'offline' }));
      });
    return () => controller.abort();
  }, [kind]);
  return state;
}

// One item by slug. `item` is undefined while it is still being looked up and null if it does not exist.
export function useContentItem(kind, slug) {
  const { items, status } = useContent(kind);
  const item = items.find((i) => i.slug === slug);
  return { items, status, item: item ?? (status === 'snapshot' ? undefined : null) };
}
