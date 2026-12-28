import { api } from '../../services/api.js';
import { useForm } from '../../hooks/useForm.js';
import { FormShell } from './FormShell.jsx';
import { Consent, TextArea, TextField } from './Fields.jsx';

export function ContactForm() {
  const form = useForm({
    name: 'contact',
    required: { name: 'Enter your name.', email: 'Enter your email address.', subject: 'Enter a subject.', message: 'Write your message.', consent: 'Please confirm that you agree.' },
    send: (data) => api('/contact', { method: 'POST', body: Object.fromEntries(data) }),
  });
  return (
    <FormShell form={form} label="Contact" submit="Send message" whatsapp="Hello Poeage Nexus, I have just sent a message through your website."
      success={{ title: 'Your message is on its way', body: 'We will read it and reply by email.' }}>
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField form={form} name="name" label="Name" autoComplete="name" />
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
        <TextField form={form} name="company" label="Company" autoComplete="organization" optional />
        <TextField form={form} name="phone" label="Phone" type="tel" autoComplete="tel" optional />
      </div>
      <TextField form={form} name="subject" label="Subject" />
      <TextArea form={form} name="message" label="Message" />
      <Consent form={form}>Poeage Nexus may use these details to answer me.</Consent>
    </FormShell>
  );
}
