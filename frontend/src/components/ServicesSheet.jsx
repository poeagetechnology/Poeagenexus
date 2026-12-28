import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { AppLink } from './AppLink.jsx';
import { IsoGlyph } from './IsoGlyph.jsx';
import { serviceGroups, servicePath } from '../data/services/index.js';

// Bottom sheet for phones. A native <dialog> gives focus handling and Escape; the handle can be dragged down to close.
export function ServicesSheet({ open, onClose }) {
  const ref = useRef(null);
  const drag = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);

  const start = (e) => {
    if (e.target.closest('button')) return;
    drag.current = { y: e.clientY, time: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current.style.transition = 'none';
  };
  const move = (e) => {
    if (drag.current) ref.current.style.translate = `0 ${Math.max(0, e.clientY - drag.current.y)}px`;
  };
  const end = (e) => {
    if (!drag.current) return;
    const distance = e.clientY - drag.current.y;
    const speed = distance / Math.max(1, e.timeStamp - drag.current.time);
    drag.current = null;
    ref.current.style.transition = '';
    ref.current.style.translate = '';
    if (distance > 110 || (distance > 30 && speed > 0.5)) onClose();
  };

  return (
    <dialog ref={ref} id="services-sheet" aria-labelledby="services-sheet-title" className="sheet" onClose={onClose} onClick={(e) => { if (e.target === ref.current || e.target.closest('a')) onClose(); }}>
      <div className="flex max-h-[86dvh] flex-col">
        <div onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="shrink-0 touch-none px-5 pt-3 pb-2">
          <span aria-hidden="true" className="mx-auto block h-1.5 w-11 rounded-full bg-[#b9c6d8]" />
          <div className="mt-3 flex items-center justify-between">
            <h2 id="services-sheet-title" className="text-2xl">Our services</h2>
            <button type="button" onClick={onClose} className="-mr-2 grid h-12 w-12 place-items-center rounded-full active:bg-mist"><X aria-hidden="true" /><span className="sr-only">Close services</span></button>
          </div>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {serviceGroups.map((group) => (
            <section key={group.name} className="mb-6">
              <h3 className="font-sans text-sm font-semibold tracking-normal text-[#5b6980]">{group.name}</h3>
              <ul className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {group.services.map((s) => (
                  <li key={s.slug}>
                    <AppLink to={servicePath(s.slug)} className="flex h-full min-h-28 flex-col justify-between gap-2 rounded-2xl bg-[#eef4fd] p-3.5 text-[0.95rem] leading-snug font-semibold transition-transform active:scale-[0.97]">
                      <IsoGlyph name={s.glyph} className="h-12 w-12" />{s.name}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <AppLink to="/services" className="btn btn-primary w-full">Compare all services</AppLink>
        </div>
      </div>
    </dialog>
  );
}
