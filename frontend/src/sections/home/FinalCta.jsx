import { AppLink } from '../../components/AppLink.jsx';

export function FinalCta() {
  return (
    <section className="bg-blue text-white">
      <div className="wrap py-16 lg:py-28">
        <h2 className="max-w-[16ch] text-[clamp(2.1rem,1.2rem+3.4vw,4.25rem)] leading-[1.05]">Let’s Build a Stronger Workforce Together.</h2>
        <div className="mt-8 grid gap-3 sm:flex sm:gap-4">
          <AppLink to="/contact" className="btn btn-light">Talk to us</AppLink>
          <AppLink to="/services/hr-outsourcing#consultation" className="btn btn-ghost">Request an HR consultation</AppLink>
        </div>
      </div>
    </section>
  );
}
