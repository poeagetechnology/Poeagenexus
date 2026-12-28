import { Plus } from 'lucide-react';
import { AppLink } from '../../components/AppLink.jsx';
import { IsoGlyph } from '../../components/IsoGlyph.jsx';

const items = [
  ['HR Administration', 'Records, letters, leave data and routine questions.'],
  ['Payroll Administration', 'Monthly inputs collected, checked and approved.'],
  ['Employee Lifecycle Management', 'Confirmations, transfers, changes and exits.'],
  ['Recruitment Coordination', 'Interview scheduling and candidate updates.'],
  ['HR Documentation', 'Templates, policy drafts and orderly files.'],
  ['HR Reporting', 'Headcount, joiners, leavers and open roles.'],
  ['Employee Onboarding', 'From the signed offer to the first weeks at work.'],
  ['HR Process Support', 'Simpler steps, written down and assigned.'],
];

export function HrOutsourcing() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="h-section max-w-[17ch]">Smarter HR Operations. Stronger Organizations.</h2>
            <p className="lead mt-5 max-w-[56ch]">Hand over the recurring HR work and keep the decisions. We agree a written scope, a monthly calendar and a named contact.</p>
          </div>
          <IsoGlyph name="hr" float className="mx-auto hidden w-72 lg:block" />
        </div>
        <div className="mt-8 grid gap-2 lg:hidden">
          {items.map(([name, text], i) => (
            <details key={name} name="hr-tasks" open={i === 0} className="faq group rounded-2xl bg-mist px-4 open:bg-[#e0ecff]">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 font-display text-[1.0625rem] font-semibold [&::-webkit-details-marker]:hidden">
                {name}<Plus aria-hidden="true" className="h-5 w-5 shrink-0 text-electric transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-4">{text}</p>
            </details>
          ))}
        </div>
        <dl className="rule mt-12 hidden grid-cols-2 gap-x-12 border-t lg:grid">
          {items.map(([name, text]) => (
            <div key={name} className="rule border-b py-5">
              <dt className="font-display text-lg font-semibold">{name}</dt>
              <dd className="muted mt-1">{text}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid gap-6 lg:mt-10 rounded-(--radius-panel) bg-mist p-6 lg:grid-cols-[1fr_auto] lg:items-center lg:p-8">
          <p className="max-w-[78ch]"><strong className="font-semibold">Administrative support, not regulated advice.</strong> We prepare and coordinate HR and payroll data. Tax calculation, statutory filings such as PF, ESI and TDS, legal advice and acting as an employer of record are carried out by qualified or authorised specialists.</p>
          <AppLink to="/services/hr-outsourcing" className="btn btn-primary justify-self-start">See the full scope</AppLink>
        </div>
      </div>
    </section>
  );
}
