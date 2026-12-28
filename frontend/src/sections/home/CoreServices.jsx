import { Rail } from '../../components/Rail.jsx';
import { Reveal } from '../../animations/Reveal.jsx';
import { serviceBySlug } from '../../data/services/index.js';
import { ServiceCard } from '../ServiceCard.jsx';

const lead = ['it-recruitment', 'hr-outsourcing'];
const rest = ['recruitment-process-outsourcing', 'it-staffing', 'global-talent-solutions', 'hr-operations', 'payroll-administration', 'workforce-consulting'];

export function CoreServices() {
  return (
    <section className="section bg-mist">
      <div className="wrap">
        <h2 className="h-section max-w-[20ch]">Hiring and HR, under one roof</h2>
        <p className="lead mt-5 max-w-[58ch]">Start with the service you need today. Each one works on its own and connects to the others when you grow.</p>
        <Reveal className="mt-8 lg:mt-12">
          <Rail label="Services" className="lg:grid lg:grid-cols-6 lg:gap-5">
          {lead.map((slug) => <li key={slug} className="lg:col-span-3"><ServiceCard service={serviceBySlug[slug]} large /></li>)}
          {rest.map((slug) => <li key={slug} className="lg:col-span-2"><ServiceCard service={serviceBySlug[slug]} /></li>)}
          </Rail>
        </Reveal>
      </div>
    </section>
  );
}
