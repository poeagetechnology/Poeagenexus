import { useId } from 'react';
import { api } from '../../services/api.js';
import { useForm } from '../../hooks/useForm.js';
import { AppLink } from '../AppLink.jsx';
import { Honeypot } from './Fields.jsx';

export function NewsletterForm() {
  const id = useId();
  const form = useForm({
    name: 'newsletter',
    required: { email: 'Enter your email address.' },
    send: (data) => api('/newsletter', { method: 'POST', body: { ...Object.fromEntries(data), consent: true } }),
  });
  if (form.status === 'success') return <p role="status" className="mt-8">Thank you. New articles will come to your inbox.</p>;
  const error = form.status === 'error' ? form.errors.email ?? form.message : '';
  return (
    <form ref={form.formRef} onSubmit={form.onSubmit} noValidate className="relative mt-8">
      <Honeypot />
      <label htmlFor={id} className="font-medium">Get new articles by email</label>
      <div className="mt-2 flex gap-2">
        <input id={id} name="email" data-field="email" type="email" autoComplete="email" className="input min-w-0" aria-invalid={error ? true : undefined} aria-describedby={`${id}-note`} />
        <button type="submit" disabled={form.status === 'sending'} className="btn btn-light px-4">Subscribe</button>
      </div>
      <p role="alert" className="mt-2 text-sm font-medium text-[#ffb4ab] empty:hidden">{error}</p>
      <p id={`${id}-note`} className="muted mt-2 text-sm">Every email has an unsubscribe link. See our <AppLink to="/privacy-policy" className="link">privacy policy</AppLink>.</p>
    </form>
  );
}
