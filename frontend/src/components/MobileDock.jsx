import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { BriefcaseBusiness, House, LayoutGrid, MessageSquare, UserRoundPlus } from 'lucide-react';
import { AppLink } from './AppLink.jsx';
import { ServicesSheet } from './ServicesSheet.jsx';
import { WhatsAppIcon } from './WhatsAppIcon.jsx';
import { whatsappLink } from '../data/company.js';

const item = 'relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[0.75rem] font-medium leading-none transition-[color,transform] active:scale-95';
const tone = (on) => (on ? 'text-white before:absolute before:top-0.5 before:h-0.5 before:w-6 before:rounded-full before:bg-cyan' : 'text-[#b4c4db]');

// Main actions within reach of the thumb. Steps aside while reading down or typing, returns on the way up.
export function MobileDock() {
  const { pathname } = useLocation();
  const [away, setAway] = useState(false);
  const [typing, setTyping] = useState(false);
  const [sheet, setSheet] = useState(false);
  const chat = whatsappLink('Hello Poeage Nexus, I have a question about your services.');

  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 12) return;
      const atEnd = y + innerHeight > document.documentElement.scrollHeight - 80;
      setAway(y > last && y > 240 && !atEnd);
      last = y;
    };
    const field = (e) => e.target.matches?.('input:not([type=checkbox], [type=radio], [type=file]), textarea, select');
    const onFocus = (e) => setTyping(field(e));
    const onBlur = (e) => field(e) && setTyping(false);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('focusin', onFocus);
    addEventListener('focusout', onBlur);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('focusin', onFocus);
      removeEventListener('focusout', onBlur);
    };
  }, []);

  const hidden = (away || typing) && !sheet;
  const Tab = ({ to, icon: Icon, label, on }) => (
    <li><AppLink to={to} aria-current={pathname === to ? 'page' : undefined} className={`${item} ${tone(on)}`}><Icon aria-hidden="true" className="h-[1.35rem] w-[1.35rem]" />{label}</AppLink></li>
  );
  return (
    <>
      <nav aria-label="Quick actions" onFocus={() => setAway(false)}
        className={`dock fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-3xl border border-white/15 bg-navy/90 p-1.5 shadow-[0_18px_40px_-12px_rgb(7_20_38/0.7)] backdrop-blur-xl transition-transform duration-300 lg:hidden ${hidden ? 'translate-y-[160%]' : ''}`}>
        <ul className="grid grid-cols-5 items-center">
          {Tab({ to: '/', icon: House, label: 'Home', on: pathname === '/' })}
          <li>
            <button type="button" aria-haspopup="dialog" aria-expanded={sheet} onClick={() => setSheet(true)} className={`${item} w-full ${tone(pathname.startsWith('/services'))}`}>
              <LayoutGrid aria-hidden="true" className="h-[1.35rem] w-[1.35rem]" />Services
            </button>
          </li>
          <li>
            <AppLink to="/hire-talent" aria-current={pathname === '/hire-talent' ? 'page' : undefined} className="mx-0.5 flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl bg-electric text-[0.75rem] leading-none font-semibold text-white transition-transform active:scale-95">
              <UserRoundPlus aria-hidden="true" className="h-[1.35rem] w-[1.35rem]" />Hire
            </AppLink>
          </li>
          {Tab({ to: '/careers', icon: BriefcaseBusiness, label: 'Jobs', on: pathname.startsWith('/careers') })}
          {chat ? (
            <li><a href={chat} target="_blank" rel="noopener" className={`${item} text-[#5fe394]`}><WhatsAppIcon className="h-[1.35rem] w-[1.35rem]" />Chat<span className="sr-only"> on WhatsApp (opens in a new tab)</span></a></li>
          ) : Tab({ to: '/contact', icon: MessageSquare, label: 'Contact', on: pathname === '/contact' })}
        </ul>
      </nav>
      <ServicesSheet open={sheet} onClose={() => setSheet(false)} />
    </>
  );
}
