import { useEffect, useRef } from 'react';
import { CircleCheck } from 'lucide-react';
import { whatsappLink } from '../../data/company.js';
import { Honeypot } from './Fields.jsx';

export function FormShell({ form, submit, success, whatsapp, children, label }) {
  const done = useRef(null);
  useEffect(() => {
    if (form.status === 'success') done.current?.focus();
  }, [form.status]);

  if (form.status === 'success') {
    const chat = whatsapp && whatsappLink(`${whatsapp}${form.reference ? ` My reference is ${form.reference}.` : ''}`);
    return (
      <div role="status" className="rounded-(--radius-panel) bg-mist p-8 text-ink">
        <CircleCheck aria-hidden="true" className="h-10 w-10 text-electric" />
        <h3 ref={done} tabIndex={-1} className="mt-4 text-2xl outline-none">{success.title}</h3>
        <p className="mt-3 max-w-[52ch] text-[#5b6980]">{success.body}</p>
        {form.reference && <p className="mt-5">Your reference: <strong className="font-semibold">{form.reference}</strong></p>}
        {chat && <a href={chat} target="_blank" rel="noopener" className="btn btn-ghost mt-6">Continue on WhatsApp</a>}
      </div>
    );
  }
  return (
    <form ref={form.formRef} onSubmit={form.onSubmit} noValidate aria-label={label} className="relative grid gap-6 text-ink">
      <Honeypot />
      {children}
      <div>
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={form.status === 'sending'}>{form.status === 'sending' ? 'Sending…' : submit}</button>
        <p role="alert" className="mt-3 font-medium text-danger empty:hidden">{form.status === 'error' ? form.message : ''}</p>
      </div>
    </form>
  );
}
