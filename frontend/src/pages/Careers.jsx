import { Seo } from '../seo/Seo.jsx';
import { AppLink } from '../components/AppLink.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { CandidateForm } from '../components/forms/CandidateForm.jsx';
import { useContent } from '../hooks/useContent.js';
import { jobFacts } from '../utils/format.js';

const crumbs = [['Home', '/'], ['Career Opportunities', '/careers']];

function JobRow({ job }) {
  const f = jobFacts(job);
  return (
    <li className="rule group relative grid gap-2 border-b py-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
      <div>
        <h3 className="text-2xl"><AppLink to={`/careers/${job.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{job.title}</AppLink></h3>
        <p className="muted mt-2 max-w-[60ch]">{job.summary}</p>
      </div>
      <p className="lg:text-right">{f.place}<span className="muted block">{[f.mode, f.type, f.experience].filter(Boolean).join(', ')}</span></p>
    </li>
  );
}

export function Component() {
  const { items, status } = useContent('jobs');
  return (
    <>
      <Seo path="/careers" crumbs={crumbs} title="IT Jobs & Career Opportunities in Technology"
        description="See open IT vacancies handled by Poeage Nexus, or register your profile and résumé so a recruiter can contact you about matching technology roles." />
      <PageHero compact crumbs={crumbs} title="Career opportunities in technology" lead="Apply for an open vacancy, or register once and let a recruiter contact you when something fits.">
        <a href="#register" className="btn btn-primary">Register my profile</a>
      </PageHero>
      <section className="section" aria-labelledby="open-roles">
        <div className="wrap">
          <h2 id="open-roles" className="h-section">Open vacancies</h2>
          {items.length > 0 ? <ul className="rule mt-8 border-t">{items.map((j) => <JobRow key={j.slug} job={j} />)}</ul> : (
            <div className="mt-8 max-w-3xl rounded-(--radius-panel) bg-mist p-7 lg:p-9">
              <p className="font-display text-xl font-semibold">{status === 'offline' ? 'We cannot load the current vacancies right now.' : 'There are no published vacancies today.'}</p>
              <p className="muted mt-2">{status === 'offline' ? 'Please try again in a few minutes. You can still register your profile below.' : 'Register below and a recruiter can contact you when a matching role comes in.'}</p>
            </div>
          )}
        </div>
      </section>
      <section id="register" className="section bg-mist">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <h2 className="h-section max-w-[12ch]">Register your profile</h2>
            <p className="lead mt-5">It takes a few minutes. Your résumé is stored privately and only authorised recruiters can open it.</p>
            <p className="mt-6">Want to polish your CV first? <AppLink to="/insights/technology-cv-recruiters-read" className="link">Read what recruiters look for</AppLink>.</p>
          </div>
          <div className="min-w-0 rounded-(--radius-panel) bg-white p-6 shadow-[0_18px_40px_-28px_rgb(7_20_38/0.35)] sm:p-9"><CandidateForm /></div>
        </div>
      </section>
      <FaqSection ids={['candidates-apply', 'what-happens-to-cv', 'discuss-employer']} />
    </>
  );
}
