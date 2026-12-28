import { Breadcrumbs } from './Breadcrumbs.jsx';
import { IsoGlyph } from './IsoGlyph.jsx';

export function PageHero({ crumbs, title, lead, glyph, children, compact = false }) {
  return (
    <header className="on-dark overflow-hidden">
      <div className={`wrap grid items-center gap-10 pt-24 lg:pt-36 ${compact ? 'pb-12 lg:pb-16' : 'pb-12 lg:pb-24'} ${glyph ? 'lg:grid-cols-[1.35fr_1fr]' : ''}`}>
        <div>
          {crumbs && <Breadcrumbs items={crumbs} />}
          <h1 className="h-page mt-5 max-w-[18ch] lg:max-w-[20ch]">{title}</h1>
          {lead && <p className="lead mt-4 lg:mt-6 max-w-[56ch]">{lead}</p>}
          {children && <div className="mt-7 flex flex-wrap items-center gap-3 max-sm:[&>.btn]:grow lg:mt-8 lg:gap-4">{children}</div>}
        </div>
        {glyph && <IsoGlyph name={glyph} float className="-mt-14 -mr-6 -mb-20 ml-auto w-52 sm:w-72 lg:m-0 lg:mx-auto lg:w-full lg:max-w-md" />}
      </div>
    </header>
  );
}
