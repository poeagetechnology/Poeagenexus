import { Seo } from '../seo/Seo.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { PageHero } from '../components/PageHero.jsx';

export function Missing({ title, body, to, label }) {
  return (
    <>
      <Seo path="/404" title={title} description={body} noindex />
      <PageHero title={title} lead={body} glyph="staffing"><AppLink to={to} className="btn btn-primary">{label}</AppLink><AppLink to="/contact" className="btn btn-ghost">Contact us</AppLink></PageHero>
    </>
  );
}

export function Loading({ path }) {
  return (
    <div className="on-dark min-h-[70svh]">
      <Seo path={path} title="Loading" description="Loading content from Poeage Nexus." />
      <p role="status" className="wrap muted pt-40">Loading…</p>
    </div>
  );
}

export const Component = () => <Missing title="This page does not exist" body="The address may be mistyped, or the page may have moved. The menu above lists everything on the site." to="/" label="Go to the homepage" />;
