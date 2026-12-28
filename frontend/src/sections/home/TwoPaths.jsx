import { AppLink } from '../../components/AppLink.jsx';
import { IsoGlyph } from '../../components/IsoGlyph.jsx';

function Path({ id, title, body, to, label, glyph, className, button }) {
  return (
    <section aria-labelledby={id} className={`group relative overflow-hidden rounded-(--radius-panel) p-6 lg:p-12 ${className}`}>
      <div className="relative z-10 max-w-md">
        <h2 id={id} className="h-section">{title}</h2>
        <p className="mt-4 max-w-[36ch] text-lg opacity-90">{body}</p>
        <AppLink to={to} className={`btn mt-6 lg:mt-8 ${button}`}>{label}</AppLink>
      </div>
      <IsoGlyph name={glyph} className="-mt-2 -mr-2 -mb-2 ml-auto w-32 lg:-mt-10 lg:-mr-4 lg:-mb-6 lg:w-72" />
    </section>
  );
}

export function TwoPaths() {
  return (
    <div className="wrap grid gap-4 pb-14 lg:grid-cols-2 lg:pb-32">
      <Path id="employers" title="Build Your Dream Technology Team." body="Describe the role in a few lines. We will come back with questions before we come back with profiles." to="/hire-talent" label="Request hiring support" glyph="staffing" className="bg-navy text-white" button="btn-primary" />
      <Path id="candidates" title="Your Next Career Opportunity Starts Here." body="See open vacancies or register once and let the right role find you." to="/careers" label="Explore opportunities" glyph="rpo" className="bg-[#d9e8ff] text-navy" button="bg-navy text-white hover:bg-navy-3" />
    </div>
  );
}
