import { Rail } from '../../components/Rail.jsx';

const reasons = [
  ['Technology-focused recruitment', 'We concentrate on technology roles, so the first conversation with a candidate is about the work and not only the job title.'],
  ['Structured hiring processes', 'The same six stages for every role, with notes you can compare from one candidate to the next.'],
  ['Client-centric approach', 'We fit into your tools, your interview style and your calendar.'],
  ['Transparent communication', 'If a search is stuck, you hear it from us, together with the reason and a suggestion.'],
  ['Integrated HR support', 'Recruitment, onboarding and HR administration can sit with one partner, so nothing is lost at the handover.'],
  ['Long-term business relationships', 'We would like to be useful to you after the vacancy is filled. That influences the advice we give before it is.'],
];

export function Why() {
  return (
    <section className="section">
      <div className="wrap grid gap-7 lg:gap-12 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <h2 className="h-section max-w-[12ch] lg:sticky lg:top-28 lg:self-start">Why Poeage Nexus</h2>
        <div className="min-w-0">
          <Rail label="Reasons to work with us" className="lg:grid lg:grid-cols-2 lg:gap-x-12 lg:gap-y-10">
          {reasons.map(([title, text]) => (
            <li key={title} className="max-lg:rounded-(--radius-panel) max-lg:bg-[#dff4fa] max-lg:p-6 lg:border-l-2 lg:border-cyan lg:pl-5">
              <h3 className="text-xl leading-snug">{title}</h3>
              <p className="mt-2 text-[#475467] lg:text-(--muted)">{text}</p>
            </li>
          ))}
          </Rail>
        </div>
      </div>
    </section>
  );
}
