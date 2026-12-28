import { Check } from 'lucide-react';
import { AppLink } from '../../components/AppLink.jsx';
import { Inline } from '../../components/RichText.jsx';
import { GlobalNetwork } from '../GlobalNetwork.jsx';

// Building blocks for service pages. Each page chooses its own blocks and order in data/services.
const H = ({ children }) => <h2 className="h-section max-w-[20ch]">{children}</h2>;
const Intro = ({ text }) => text ? <p className="lead mt-5 max-w-[60ch]">{text}</p> : null;

function Prose({ heading, body }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <H>{heading}</H>
      <div className="grid gap-5 text-lg leading-relaxed">{body.map((p) => <p key={p}><Inline text={p} /></p>)}</div>
    </div>
  );
}

function Roles({ heading, intro, groups }) {
  return (
    <>
      <H>{heading}</H>
      <Intro text={intro} />
      <dl className="rule mt-10 border-t">
        {groups.map(([name, stack, to]) => (
          <div key={name} className="rule grid gap-1 border-b py-5 sm:grid-cols-[1fr_1.6fr] sm:gap-10">
            <dt className="font-display text-xl font-semibold leading-snug">{to ? <AppLink to={to} className="link">{name}</AppLink> : name}</dt>
            <dd className="muted">{stack}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Compare({ heading, columns, rows }) {
  return (
    <>
      <H>{heading}</H>
      <table className="mt-10 block w-full text-left md:table md:border-collapse">
        <thead className="sr-only md:not-sr-only md:table-header-group">
          <tr className="border-b-2 border-ink">{columns.map((c, i) => <th key={c || i} scope="col" className="py-3 pr-8 font-semibold">{c || <span className="sr-only">Aspect</span>}</th>)}</tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map(([label, ...cells]) => (
            <tr key={label} className="rule block border-b py-5 md:table-row md:py-0">
              <th scope="row" className="block font-display text-lg font-semibold md:table-cell md:w-[22%] md:py-5 md:pr-8 md:align-top">{label}</th>
              {cells.map((cell, i) => (
                <td key={i} className="mt-2 block md:mt-0 md:table-cell md:py-5 md:pr-8 md:align-top">
                  <span className="muted block text-sm md:hidden" aria-hidden="true">{columns[i + 1]}</span>{cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Steps({ heading, items }) {
  return (
    <>
      <H>{heading}</H>
      <ol className={`steps mt-8 grid gap-x-10 sm:grid-cols-2 sm:gap-y-10 lg:mt-12 ${items.length % 4 === 0 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {items.map(([title, body], i) => (
          <li key={title} className="border-electric max-sm:border-l-2 max-sm:pb-7 max-sm:pl-5 max-sm:last:pb-0 sm:border-t-2 sm:pt-5">
            <h3 className="text-xl"><span className="mr-2 text-electric">{i + 1}.</span>{title}</h3>
            <p className="muted mt-2">{body}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

function Split({ heading, intro, left, right }) {
  const side = ([title, items], cls) => (
    <div className={`rounded-(--radius-panel) p-7 lg:p-9 ${cls}`}>
      <h3 className="text-xl">{title}</h3>
      <ul className="mt-4">{items.map((t) => <li key={t} className="rule border-t py-3"><Inline text={t} /></li>)}</ul>
    </div>
  );
  return (
    <>
      <H>{heading}</H>
      <Intro text={intro} />
      <div className="mt-10 grid gap-5 lg:grid-cols-2">{side(left, 'on-dark')}{side(right, 'border border-line bg-white')}</div>
    </>
  );
}

function Detail({ heading, items }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
      <h2 className="h-section max-w-[14ch] lg:sticky lg:top-28 lg:self-start">{heading}</h2>
      <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
        {items.map(([title, body]) => (
          <div key={title}>
            <dt className="font-display text-xl font-semibold leading-snug">{title}</dt>
            <dd className="muted mt-2">{body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Checklist({ heading, items }) {
  return (
    <>
      <H>{heading}</H>
      <ul className="mt-9 grid gap-x-10 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => <li key={t} className="flex items-start gap-3 py-2 text-lg"><Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-electric" />{t}</li>)}
      </ul>
    </>
  );
}

function Note({ heading, body }) {
  return (
    <aside className="rounded-(--radius-panel) bg-[#e0ecff] p-7 lg:p-10">
      {heading && <h2 className="h-block">{heading}</h2>}
      <p className={`max-w-[75ch] text-lg leading-relaxed ${heading ? 'mt-3' : ''}`}>{body}</p>
    </aside>
  );
}

const types = { prose: Prose, roles: Roles, compare: Compare, steps: Steps, split: Split, detail: Detail, checklist: Checklist, note: Note };

export function ServiceBlocks({ blocks }) {
  let band = 0;
  return blocks.map((block, i) => {
    if (block.type === 'network') return <GlobalNetwork key="network" heading="Which way are you hiring?" link={false} />;
    const Block = types[block.type];
    if (block.type === 'note') return <div key={i} className={band % 2 ? '' : 'bg-mist'}><div className="wrap pb-20 lg:pb-28"><Block {...block} /></div></div>;
    band += 1;
    return <section key={i} className={`section ${band % 2 ? '' : 'bg-mist'} ${blocks[i + 1]?.type === 'note' ? 'pb-12 lg:pb-16' : ''}`}><div className="wrap"><Block {...block} /></div></section>;
  });
}
