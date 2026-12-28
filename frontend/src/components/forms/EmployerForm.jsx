import { api } from '../../services/api.js';
import { technologySuggestions } from '../../data/technology.js';
import { useForm } from '../../hooks/useForm.js';
import { FormShell } from './FormShell.jsx';
import { Consent, SelectField, TagField, TextArea, TextField } from './Fields.jsx';

const engagement = [['', 'Choose one'], ['permanent', 'Permanent hire'], ['contract', 'Contract or project staffing'], ['rpo', 'Recruitment process outsourcing'], ['not-sure', 'Not sure yet']];

export function EmployerForm() {
  const form = useForm({
    name: 'employer_enquiry',
    required: {
      companyName: 'Enter your company name.', contactPerson: 'Enter the name of the person we should contact.', email: 'Enter your business email.', phone: 'Enter a phone number.',
      hiringRequirements: 'Describe the role or roles you want to fill.', technologies: 'Add at least one technology or skill.', vacancies: 'Enter the number of vacancies.', consent: 'Please confirm that you agree.',
    },
    send: (data) => api('/enquiries/employer', { method: 'POST', body: Object.fromEntries(data) }),
  });
  return (
    <FormShell form={form} label="Hiring enquiry" submit="Send hiring enquiry" whatsapp="Hello Poeage Nexus, I have just sent a hiring enquiry."
      success={{ title: 'We have your hiring enquiry', body: 'A recruiter will read it and contact you to talk through the role. If anything changes in the meantime, mention the reference below.' }}>
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField form={form} name="companyName" label="Company name" autoComplete="organization" />
        <TextField form={form} name="contactPerson" label="Contact person" autoComplete="name" />
        <TextField form={form} name="email" label="Business email" type="email" autoComplete="email" />
        <TextField form={form} name="phone" label="Phone number" type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
        <TextField form={form} name="country" label="Country" autoComplete="country-name" optional />
        <SelectField form={form} name="engagementType" label="Type of hiring" options={engagement} optional />
      </div>
      <TextArea form={form} name="hiringRequirements" label="Hiring requirements" hint="Role, main responsibilities, location or working model, and when you need the person." />
      <div className="grid gap-6 sm:grid-cols-[2fr_1fr]">
        <TagField form={form} name="technologies" label="Technology requirements" hint="Type a skill and press Enter." suggestions={technologySuggestions} />
        <TextField form={form} name="vacancies" label="Number of vacancies" hint="Total across all roles." type="number" min="1" inputMode="numeric" />
      </div>
      <Consent form={form}>Poeage Nexus may contact me about this enquiry.</Consent>
    </FormShell>
  );
}
