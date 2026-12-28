import { Plus } from 'lucide-react';
import { getFaqs } from '../data/faqs.js';

// Native <details>, so answers are in the HTML and work without JavaScript.
export function FaqSection({ ids, heading = 'Questions we are often asked', className = '' }) {
  return (
    <section className={`section ${className}`} aria-labelledby="faq-heading">
      <div className="wrap grid gap-6 lg:gap-10 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
        <h2 id="faq-heading" className="h-section max-w-[14ch]">{heading}</h2>
        <div className="rule border-t">
          {getFaqs(ids).map(({ id, question, answer }) => (
            <details key={id} className="faq rule group border-b">
              <summary className="flex list-none items-start justify-between gap-6 py-5 font-display text-lg font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg font-semibold leading-snug tracking-[-0.01em]">{question}</h3>
                <Plus aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-electric transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="muted max-w-[65ch] pb-6">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
