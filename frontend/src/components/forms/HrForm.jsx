import { api } from '../../services/api.js';
import { useForm } from '../../hooks/useForm.js';
import { FormShell } from './FormShell.jsx';
import { CheckboxGroup, Consent, TextArea, TextField } from './Fields.jsx';

const options = [
  ['hr-administration', 'HR administration'], ['payroll-administration', 'Payroll administration'], ['employee-lifecycle', 'Employee lifecycle management'], ['recruitment-coordination', 'Recruitment coordination'],
  ['hr-documentation', 'HR documentation'], ['hr-reporting', 'HR reporting'], ['employee-onboarding', 'Employee onboarding'], ['hr-process-support', 'HR process support'],
];

export function HrForm() {
  const form = useForm({
    name: 'hr_consultation',
    required: {
      companyName: 'Enter your company name.', contactPerson: 'Enter the name of the person we should contact.', email: 'Enter your business email.', phone: 'Enter a phone number.',
      employeeCount: 'Enter the number of employees.', services: 'Choose at least one service.', requirements: 'Tell us briefly what you need.', consent: 'Please confirm that you agree.',
    },
    send: (data) => api('/enquiries/hr-outsourcing', { method: 'POST', body: { ...Object.fromEntries(data), services: data.getAll('services') } }),
  });
  return (
    <FormShell form={form} label="HR consultation request" submit="Request a consultation" whatsapp="Hello Poeage Nexus, I have just requested an HR consultation."
      success={{ title: 'Your consultation request is in', body: 'We will look at the services you selected and contact you to arrange a conversation.' }}>
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField form={form} name="companyName" label="Company name" autoComplete="organization" />
        <TextField form={form} name="employeeCount" label="Number of employees" type="number" min="1" inputMode="numeric" />
        <TextField form={form} name="contactPerson" label="Contact person" autoComplete="name" />
        <TextField form={form} name="email" label="Business email" type="email" autoComplete="email" />
        <TextField form={form} name="phone" label="Phone number" type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
      </div>
      <CheckboxGroup form={form} name="services" legend="Which HR services do you need?" options={options} />
      <TextArea form={form} name="requirements" label="Business requirements" hint="What is working today, what is not, and which tools you use." />
      <Consent form={form}>Poeage Nexus may contact me about this request.</Consent>
    </FormShell>
  );
}
