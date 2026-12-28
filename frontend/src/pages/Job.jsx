import { useParams } from 'react-router';
import { Seo } from '../seo/Seo.jsx';
import { jobPosting } from '../seo/schema.js';
import { PageHero } from '../components/PageHero.jsx';
import { Markdown } from '../components/RichText.jsx';
import { CandidateForm } from '../components/forms/CandidateForm.jsx';
import { useContentItem } from '../hooks/useContent.js';
import { formatDate, jobFacts } from '../utils/format.js';
import { Loading, Missing } from './NotFound.jsx';

export function Component() {
  const { slug } = useParams();
  const { item: job } = useContentItem('jobs', slug);
  if (job === undefined) return <Loading path={`/careers/${slug}`} />;
  if (!job) return <Missing title="This vacancy is no longer open" body="It may have been filled or closed. Have a look at the current vacancies or register your profile." to="/careers" label="See career opportunities" />;
  const f = jobFacts(job);
  const crumbs = [['Home', '/'], ['Career Opportunities', '/careers'], [job.title, `/careers/${job.slug}`]];
  const facts = [['Location', f.place], ['Working model', f.mode], ['Type', f.type], ['Experience', f.experience], ['Openings', String(job.openings)], ['Employer', job.hiringOrganization ?? 'Confidential until we speak'], ['Published', formatDate(job.publishedAt)], ['Apply by', job.validThrough && formatDate(job.validThrough)]].filter(([, v]) => v);
  return (
    <>
      <Seo path={`/careers/${job.slug}`} crumbs={crumbs} title={`${job.title}, ${f.place}`} description={job.summary} schema={[jobPosting(job)]} />
      <PageHero compact crumbs={crumbs} title={job.title} lead={job.summary}><a href="#apply" className="btn btn-primary">Apply now</a></PageHero>
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <Markdown source={job.description} />
          <div>
            <dl className="rounded-(--radius-panel) bg-mist p-7">{facts.map(([k, v]) => <div key={k} className="rule flex justify-between gap-6 border-b py-3 last:border-0"><dt className="muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
            <h2 className="mt-8 text-xl">Skills</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{job.skills.map((s) => <li key={s} className="rounded bg-[#e3ecfb] px-2.5 py-1">{s}</li>)}</ul>
          </div>
        </div>
      </section>
      <section id="apply" className="section bg-mist">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="h-section max-w-[12ch]">Apply for this role</h2>
          <div className="rounded-(--radius-panel) bg-white p-6 sm:p-9"><CandidateForm job={job} /></div>
        </div>
      </section>
    </>
  );
}
