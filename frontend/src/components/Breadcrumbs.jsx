import { AppLink } from './AppLink.jsx';

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="muted text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map(([name, path], i) => (
          <li key={path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === items.length - 1 ? <span aria-current="page">{name}</span> : <AppLink to={path} className="underline-offset-4 hover:underline">{name}</AppLink>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
