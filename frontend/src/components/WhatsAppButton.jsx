import { WhatsAppIcon } from './WhatsAppIcon.jsx';
import { whatsappLink } from '../data/company.js';

// Large screens only. On phones WhatsApp is part of the bottom bar, where it does not cover text.
export function WhatsAppButton() {
  const href = whatsappLink('Hello Poeage Nexus, I have a question about your services.');
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener" className="fixed right-4 bottom-4 z-30 hidden h-14 items-center gap-2 rounded-full bg-[#25d366] px-5 font-semibold text-navy shadow-lg transition-colors hover:bg-[#4be083] lg:inline-flex">
      <WhatsAppIcon className="h-7 w-7" />WhatsApp<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
