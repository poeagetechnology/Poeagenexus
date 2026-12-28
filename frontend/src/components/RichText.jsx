import { Fragment } from 'react';
import { AppLink } from './AppLink.jsx';

// Small, safe Markdown subset. It builds React elements, so stored text can never become raw HTML.
const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
const safeUrl = (url) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url) ? url : null);

export function Inline({ text }) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index} className="font-semibold">{m[1]}</strong>);
    else if (m[2]) out.push(<code key={m.index} className="rounded bg-mist px-1 py-0.5 text-[0.92em]">{m[2]}</code>);
    else {
      const url = safeUrl(m[4]);
      out.push(url ? <AppLink key={m.index} to={url} className="link">{m[3]}</AppLink> : m[3]);
    }
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

export const headingId = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const headingsOf = (source) => [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());

export function Markdown({ source }) {
  const blocks = source.replace(/\r\n?/g, '\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose-nexus">
      {blocks.map((block, i) => {
        const heading = block.match(/^(#{2,3}) (.+)$/);
        if (heading) {
          const Tag = heading[1].length === 2 ? 'h2' : 'h3';
          return <Tag key={i} id={headingId(heading[2])}><Inline text={heading[2]} /></Tag>;
        }
        const lines = block.split('\n');
        if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}><Inline text={l.slice(2)} /></li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\d+\. /, '')} /></li>)}</ol>;
        if (lines.every((l) => l.startsWith('> '))) return <blockquote key={i}><Inline text={lines.map((l) => l.slice(2)).join(' ')} /></blockquote>;
        return <p key={i}><Inline text={lines.join(' ')} /></p>;
      })}
    </div>
  );
}
