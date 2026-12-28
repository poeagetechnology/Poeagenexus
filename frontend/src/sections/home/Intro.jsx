import { AppLink } from '../../components/AppLink.jsx';
import { company } from '../../data/company.js';

export function Intro() {
  return (
    <section className="section">
      <div className="wrap grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <h2 className="h-section max-w-[15ch] lg:text-[3.4rem]">Your Strategic Partner in Talent and HR Excellence.</h2>
        <div className="lg:pt-2">
          <p className="text-lg leading-relaxed lg:text-xl">{company.name} brings two things together that growing companies usually buy separately: finding the right technology people, and running the HR work that begins once they join.</p>
          <p className="muted mt-6 max-lg:hidden">Our recruitment work centres on software, data, cloud and security roles. Our HR outsourcing covers onboarding, records, reporting and payroll inputs. You can use one without the other. Together they mean that the promise made to a candidate and the experience of a new employee come from the same place.</p>
          <p className="muted mt-6">{company.name} is a brand of {company.parent}. We work from India with employers and candidates at home and abroad. Our founder is {company.founder.title} {company.founder.name}.</p>
          <p className="mt-8"><AppLink to="/about" className="link font-medium">Read more about us</AppLink></p>
        </div>
      </div>
    </section>
  );
}
